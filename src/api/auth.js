/**
 * Chamadas de autenticação da API.
 *
 * @param {{ request: Function }} client Veja `createApiClient`.
 */
export function createAuthApi(client) {
  return {
    /** @returns {Promise<{ token: string, user: { id: string, email: string } }>} */
    register: ({ email, password }) =>
      client.request('/auth/register', { method: 'POST', body: { email, password } }),

    /** @returns {Promise<{ token: string, user: { id: string, email: string } }>} */
    login: ({ email, password }) =>
      client.request('/auth/login', { method: 'POST', body: { email, password } }),

    /** @returns {Promise<{ id: string, email: string }>} O usuário dono do token. */
    me: async (token) => (await client.request('/auth/me', { token })).user,
  }
}