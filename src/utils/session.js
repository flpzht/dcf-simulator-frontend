import { ApiError } from '@/api/client'

/** Chave do localStorage onde o token de login fica guardado. */
export const TOKEN_STORAGE_KEY = 'dcf-simulator:token'

/** Sessão de quem não está logado. */
export const ANONYMOUS = Object.freeze({ status: 'anonymous', user: null, token: null })

/**
 * Estado inicial. Com um token guardado, a sessão fica "carregando" até a API
 * confirmar que ele ainda vale.
 *
 * @param {unknown} storedToken O que estava no localStorage.
 */
export function initialSession(storedToken) {
  if (typeof storedToken === 'string' && storedToken !== '') {
    return { status: 'loading', user: null, token: storedToken }
  }
  return ANONYMOUS
}

/**
 * Pergunta à API se o token guardado ainda vale. Só um 401 (token inválido ou
 * expirado) manda apagá-lo: uma falha de rede não deve deslogar ninguém.
 *
 * @returns {Promise<{ session: object, shouldClearToken: boolean }>}
 */
export async function restoreSession(authApi, token) {
  try {
    const user = await authApi.me(token)
    return { session: { status: 'authenticated', user, token }, shouldClearToken: false }
  } catch (error) {
    const expired = error instanceof ApiError && error.status === 401
    return { session: ANONYMOUS, shouldClearToken: expired }
  }
}

/**
 * Cadastra ou entra, conforme o modo. Erros da API (`ApiError`) sobem para
 * quem chamou mostrar ao usuário.
 *
 * @param {'login' | 'register'} mode
 * @param {{ email: string, password: string }} credentials
 */
export async function signIn(authApi, mode, credentials) {
  const { token, user } =
    mode === 'register' ? await authApi.register(credentials) : await authApi.login(credentials)
  return { status: 'authenticated', user, token }
}