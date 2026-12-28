import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  SLOW_REQUEST_DELAY_MS,
  hasSlowRequest,
  subscribeSlowRequests,
  watchRequest,
} from './slowRequests'

/** Promessa que o teste resolve ou rejeita quando quiser. */
function controllable() {
  let resolve
  let reject
  const promise = new Promise((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

describe('watchRequest', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('não marca como demorada antes do limite', () => {
    const { promise } = controllable()
    watchRequest(promise)

    vi.advanceTimersByTime(SLOW_REQUEST_DELAY_MS - 1)

    expect(hasSlowRequest()).toBe(false)
  })

  it('marca como demorada ao passar do limite e desmarca quando termina', async () => {
    const { promise, resolve } = controllable()
    watchRequest(promise)

    vi.advanceTimersByTime(SLOW_REQUEST_DELAY_MS)
    expect(hasSlowRequest()).toBe(true)

    resolve('ok')
    await promise
    expect(hasSlowRequest()).toBe(false)
  })

  it('desmarca também quando a chamada falha', async () => {
    const { promise, reject } = controllable()
    const watched = watchRequest(promise)
    watched.catch(() => {})

    vi.advanceTimersByTime(SLOW_REQUEST_DELAY_MS)
    expect(hasSlowRequest()).toBe(true)

    reject(new Error('falhou'))
    await watched.catch(() => {})
    expect(hasSlowRequest()).toBe(false)
  })

  it('não chega a marcar se a chamada termina antes do limite', async () => {
    const { promise, resolve } = controllable()
    watchRequest(promise)

    resolve('rápido')
    await promise
    vi.advanceTimersByTime(SLOW_REQUEST_DELAY_MS * 2)

    expect(hasSlowRequest()).toBe(false)
  })

  it('devolve a própria promessa, com o mesmo resultado', async () => {
    const { promise, resolve } = controllable()
    const watched = watchRequest(promise)

    resolve(42)

    await expect(watched).resolves.toBe(42)
  })

  it('só desmarca quando todas as chamadas demoradas terminam', async () => {
    const first = controllable()
    const second = controllable()
    watchRequest(first.promise)
    watchRequest(second.promise)
    vi.advanceTimersByTime(SLOW_REQUEST_DELAY_MS)

    first.resolve()
    await first.promise
    expect(hasSlowRequest()).toBe(true)

    second.resolve()
    await second.promise
    expect(hasSlowRequest()).toBe(false)
  })

  it('avisa os assinantes quando muda e para de avisar depois de cancelar', async () => {
    const listener = vi.fn()
    const unsubscribe = subscribeSlowRequests(listener)
    const { promise, resolve } = controllable()
    watchRequest(promise)

    vi.advanceTimersByTime(SLOW_REQUEST_DELAY_MS)
    expect(listener).toHaveBeenCalledTimes(1)

    unsubscribe()
    resolve()
    await promise
    expect(listener).toHaveBeenCalledTimes(1)
  })

  it('aceita um limite diferente do padrão', () => {
    const { promise } = controllable()
    watchRequest(promise, 100)

    vi.advanceTimersByTime(100)

    expect(hasSlowRequest()).toBe(true)
  })
})