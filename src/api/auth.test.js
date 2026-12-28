import { describe, expect, it, vi } from 'vitest'
import { createAuthApi } from './auth'

describe('createAuthApi', () => {
  it('cadastra enviando só e-mail e senha', async () => {
    const client = { request: vi.fn().mockResolvedValue({ token: 't', user: { id: '1', email: 'a@b.co' } }) }

    const result = await createAuthApi(client).register({ email: 'a@b.co', password: 'senha-123', extra: 'x' })

    expect(client.request).toHaveBeenCalledWith('/auth/register', {
      method: 'POST',
      body: { email: 'a@b.co', password: 'senha-123' },
    })
    expect(result.token).toBe('t')
  })

  it('entra enviando e-mail e senha', async () => {
    const client = { request: vi.fn().mockResolvedValue({}) }

    await createAuthApi(client).login({ email: 'a@b.co', password: 'senha-123' })

    expect(client.request).toHaveBeenCalledWith('/auth/login', {
      method: 'POST',
      body: { email: 'a@b.co', password: 'senha-123' },
    })
  })

  it('consulta o usuário do token e devolve só o usuário', async () => {
    const client = { request: vi.fn().mockResolvedValue({ user: { id: '1', email: 'a@b.co' } }) }

    const user = await createAuthApi(client).me('meu-token')

    expect(client.request).toHaveBeenCalledWith('/auth/me', { token: 'meu-token' })
    expect(user).toEqual({ id: '1', email: 'a@b.co' })
  })
})