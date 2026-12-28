import { describe, expect, it, vi } from 'vitest'
import { ApiError } from '@/api/client'
import { ANONYMOUS, initialSession, restoreSession, signIn } from './session'

const user = { id: '1', email: 'ana@exemplo.com' }

describe('initialSession', () => {
  it('fica deslogado quando não há token guardado', () => {
    expect(initialSession(null)).toBe(ANONYMOUS)
  })

  it.each([[''], [42], [{}], [undefined]])('ignora um valor guardado que não é token (%j)', (stored) => {
    expect(initialSession(stored)).toBe(ANONYMOUS)
  })

  it('fica carregando enquanto confirma o token guardado', () => {
    expect(initialSession('abc')).toEqual({ status: 'loading', user: null, token: 'abc' })
  })
})

describe('restoreSession', () => {
  it('autentica quando a API reconhece o token', async () => {
    const authApi = { me: vi.fn().mockResolvedValue(user) }

    const result = await restoreSession(authApi, 'abc')

    expect(authApi.me).toHaveBeenCalledWith('abc')
    expect(result).toEqual({
      session: { status: 'authenticated', user, token: 'abc' },
      shouldClearToken: false,
    })
  })

  it('apaga o token quando a API diz que ele é inválido ou expirou (401)', async () => {
    const authApi = { me: vi.fn().mockRejectedValue(new ApiError('Sessão inválida ou expirada.', 401)) }

    const result = await restoreSession(authApi, 'abc')

    expect(result).toEqual({ session: ANONYMOUS, shouldClearToken: true })
  })

  it('mantém o token quando a falha é de rede, para não deslogar à toa', async () => {
    const authApi = { me: vi.fn().mockRejectedValue(new ApiError('sem conexão', 0)) }

    const result = await restoreSession(authApi, 'abc')

    expect(result).toEqual({ session: ANONYMOUS, shouldClearToken: false })
  })

  it('mantém o token quando o servidor falha (500)', async () => {
    const authApi = { me: vi.fn().mockRejectedValue(new ApiError('erro', 500)) }

    expect((await restoreSession(authApi, 'abc')).shouldClearToken).toBe(false)
  })
})

describe('signIn', () => {
  const credentials = { email: 'ana@exemplo.com', password: 'senha-segura-123' }

  it('entra com login no modo "login"', async () => {
    const authApi = { login: vi.fn().mockResolvedValue({ token: 't', user }), register: vi.fn() }

    const session = await signIn(authApi, 'login', credentials)

    expect(authApi.login).toHaveBeenCalledWith(credentials)
    expect(authApi.register).not.toHaveBeenCalled()
    expect(session).toEqual({ status: 'authenticated', user, token: 't' })
  })

  it('cadastra no modo "register" e já deixa logado', async () => {
    const authApi = { login: vi.fn(), register: vi.fn().mockResolvedValue({ token: 't', user }) }

    const session = await signIn(authApi, 'register', credentials)

    expect(authApi.register).toHaveBeenCalledWith(credentials)
    expect(session.status).toBe('authenticated')
  })

  it('deixa o erro da API subir para a janela mostrar', async () => {
    const authApi = { login: vi.fn().mockRejectedValue(new ApiError('E-mail ou senha incorretos.', 401)) }

    await expect(signIn(authApi, 'login', credentials)).rejects.toThrow('E-mail ou senha incorretos.')
  })
})