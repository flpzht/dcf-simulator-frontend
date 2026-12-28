import { createAuthApi } from './auth'
import { createApiClient } from './client'

const apiUrl = import.meta.env.VITE_API_URL?.trim()

/**
 * API de autenticação, ou `null` quando `VITE_API_URL` não está definida. Sem
 * ela os recursos de conta ficam escondidos e o simulador segue funcionando
 * só com o salvamento no navegador.
 */
export const authApi = apiUrl ? createAuthApi(createApiClient(apiUrl)) : null