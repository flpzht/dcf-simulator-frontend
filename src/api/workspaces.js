/**
 * Chamadas das análises salvas na nuvem (áreas de trabalho). Todas exigem o
 * token de login.
 *
 * @param {{ request: Function }} client Veja `createApiClient`.
 */
export function createWorkspacesApi(client) {
  const path = (id) => `/workspaces/${encodeURIComponent(id)}`

  return {
    /** @returns {Promise<Array<{ id: string, name: string, createdAt: string, updatedAt: string }>>} Sem os dados. */
    list: async (token) => (await client.request('/workspaces', { token })).workspaces,

    /** @returns {Promise<{ id: string, name: string, data: object, createdAt: string, updatedAt: string }>} */
    get: async (token, id) => (await client.request(path(id), { token })).workspace,

    create: async (token, { name, data }) =>
      (await client.request('/workspaces', { method: 'POST', token, body: { name, data } }))
        .workspace,

    update: async (token, id, { name, data }) =>
      (await client.request(path(id), { method: 'PUT', token, body: { name, data } })).workspace,

    /** @returns {Promise<null>} */
    remove: (token, id) => client.request(path(id), { method: 'DELETE', token }),
  }
}