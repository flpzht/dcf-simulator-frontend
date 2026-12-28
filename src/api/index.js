import { createAuthApi } from './auth'
import { createApiClient } from './client'
import { createWorkspacesApi } from './workspaces'

const apiUrl = import.meta.env.VITE_API_URL?.trim()
const client = apiUrl ? createApiClient(apiUrl) : null

/**
 * APIs de autenticação e de análises salvas, ou `null` quando `VITE_API_URL`
 * não está definida. Sem ela os recursos de conta ficam escondidos e o
 * simulador segue funcionando só com o salvamento no navegador.
 */
export const authApi = client ? createAuthApi(client) : null
export const workspacesApi = client ? createWorkspacesApi(client) : null