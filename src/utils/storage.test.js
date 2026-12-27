import { afterEach, describe, expect, it, vi } from 'vitest'
import { clearStored, readStored, writeStored } from '@/utils/storage'

/** Armazenamento de mentira, em memória, com a interface do localStorage. */
function fakeStorage(initial = {}) {
  const data = { ...initial }
  return {
    data,
    getItem: (key) => (key in data ? data[key] : null),
    setItem: (key, value) => {
      data[key] = String(value)
    },
    removeItem: (key) => {
      delete data[key]
    },
  }
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('writeStored e readStored', () => {
  it('lê de volta o que foi salvo', () => {
    vi.stubGlobal('localStorage', fakeStorage())
    const value = { a: 1, lista: [0.1, 0.2], texto: 'oi' }

    expect(writeStored('chave', value)).toBe(true)
    expect(readStored('chave')).toEqual(value)
  })

  it('salva como JSON', () => {
    const storage = fakeStorage()
    vi.stubGlobal('localStorage', storage)

    writeStored('chave', { a: 1 })

    expect(storage.data.chave).toBe('{"a":1}')
  })

  it('devolve null quando não há nada salvo', () => {
    vi.stubGlobal('localStorage', fakeStorage())

    expect(readStored('nada')).toBeNull()
  })

  it('devolve null quando o conteúdo salvo está corrompido', () => {
    vi.stubGlobal('localStorage', fakeStorage({ chave: '{quebrado' }))

    expect(readStored('chave')).toBeNull()
  })
})

describe('clearStored', () => {
  it('remove o que foi salvo', () => {
    vi.stubGlobal('localStorage', fakeStorage({ chave: '1' }))

    expect(clearStored('chave')).toBe(true)
    expect(readStored('chave')).toBeNull()
  })
})

describe('quando o armazenamento não existe ou falha', () => {
  it('sem armazenamento, nada lança erro', () => {
    vi.stubGlobal('localStorage', undefined)

    expect(readStored('chave')).toBeNull()
    expect(writeStored('chave', 1)).toBe(false)
    expect(clearStored('chave')).toBe(false)
  })

  it('armazenamento que lança erro (bloqueado ou cheio) não derruba o app', () => {
    const broken = {
      getItem: () => {
        throw new Error('bloqueado')
      },
      setItem: () => {
        throw new Error('cheio')
      },
      removeItem: () => {
        throw new Error('bloqueado')
      },
    }
    vi.stubGlobal('localStorage', broken)

    expect(readStored('chave')).toBeNull()
    expect(writeStored('chave', 1)).toBe(false)
    expect(clearStored('chave')).toBe(false)
  })
})