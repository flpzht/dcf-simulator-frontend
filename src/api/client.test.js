import { describe, expect, it, vi } from 'vitest'
import { hasSlowRequest } from '@/utils/slowRequests'
import { ApiError, createApiClient } from './client'

function fakeResponse(status, body) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: body === undefined ? () => Promise.reject(new Error('sem corpo')) : () => Promise.resolve(body),
  }
}

describe('createApiClient', () => {
  it('monta a URL sem barra duplicada e devolve o JSON', async () => {
    const fetchFn = vi.fn().mockResolvedValue(fakeResponse(200, { ok: true }))
    const client = createApiClient('http://api.test/', fetchFn)

    const result = await client.request('/auth/me')

    expect(result).toEqual({ ok: true })
    expect(fetchFn).toHaveBeenCalledWith('http://api.test/auth/me', {
      method: 'GET',
      headers: {},
      body: undefined,
    })
  })

  it('envia o corpo como JSON e o token no cabeçalho Authorization', async () => {
    const fetchFn = vi.fn().mockResolvedValue(fakeResponse(201, {}))
    const client = createApiClient('http://api.test', fetchFn)

    await client.request('/workspaces', { method: 'POST', body: { name: 'A' }, token: 'abc' })

    expect(fetchFn).toHaveBeenCalledWith('http://api.test/workspaces', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer abc' },
      body: '{"name":"A"}',
    })
  })

  it('devolve null quando a resposta é 204 (sem corpo)', async () => {
    const client = createApiClient('http://api.test', vi.fn().mockResolvedValue(fakeResponse(204)))

    expect(await client.request('/workspaces/1', { method: 'DELETE' })).toBeNull()
  })

  it('transforma erro da API em ApiError com a mensagem do servidor e o status', async () => {
    const fetchFn = vi.fn().mockResolvedValue(fakeResponse(401, { message: 'E-mail ou senha incorretos.' }))
    const client = createApiClient('http://api.test', fetchFn)

    const error = await client.request('/auth/login').catch((e) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect(error.message).toBe('E-mail ou senha incorretos.')
    expect(error.status).toBe(401)
  })

  it('usa uma mensagem genérica quando o erro não vem em JSON', async () => {
    const client = createApiClient('http://api.test', vi.fn().mockResolvedValue(fakeResponse(502)))

    const error = await client.request('/health').catch((e) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect(error.status).toBe(502)
    expect(error.message).toBe('Algo deu errado. Tente novamente.')
  })

  it('transforma falha de rede em ApiError com status 0', async () => {
    const client = createApiClient('http://api.test', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))

    const error = await client.request('/health').catch((e) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect(error.status).toBe(0)
    expect(error.message).toContain('conectar ao servidor')
  })

  it('marca a chamada como demorada enquanto o servidor não responde', async () => {
    vi.useFakeTimers()
    try {
      let respond
      const fetchFn = vi.fn(
        () =>
          new Promise((resolve) => {
            respond = resolve
          }),
      )
      const client = createApiClient('http://api.test', fetchFn)

      const pending = client.request('/auth/me')
      expect(hasSlowRequest()).toBe(false)

      vi.advanceTimersByTime(4000)
      expect(hasSlowRequest()).toBe(true)

      respond(fakeResponse(200, { ok: true }))
      await pending
      expect(hasSlowRequest()).toBe(false)
    } finally {
      vi.useRealTimers()
    }
  })
})