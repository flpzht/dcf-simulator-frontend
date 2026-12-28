/**
 * Cliente HTTP da API do simulador. Converte qualquer falha (rede fora do ar,
 * erro do servidor, resposta que não é JSON) em um `ApiError` com mensagem
 * pronta para mostrar ao usuário.
 */

import { watchRequest } from '@/utils/slowRequests'

const NETWORK_MESSAGE = 'Não foi possível conectar ao servidor. Tente novamente em instantes.'
const GENERIC_MESSAGE = 'Algo deu errado. Tente novamente.'

export class ApiError extends Error {
  /**
   * @param {string} message Texto para o usuário.
   * @param {number} status Status HTTP, ou 0 quando nem chegou ao servidor.
   */
  constructor(message, status) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

async function readJson(response) {
  if (response.status === 204) return null
  try {
    return await response.json()
  } catch {
    return null
  }
}

/**
 * @param {string} baseUrl Endereço da API, por exemplo "http://localhost:3001".
 * @param {typeof fetch} [fetchFn] Troque nos testes para não usar a rede.
 */
export function createApiClient(baseUrl, fetchFn = (...args) => globalThis.fetch(...args)) {
  const root = baseUrl.replace(/\/+$/, '')

  /**
   * @param {string} path Caminho começando com "/", por exemplo "/auth/login".
   * @param {{ method?: string, body?: unknown, token?: string | null }} [options]
   * @returns {Promise<any>} O JSON da resposta, ou `null` se não houver corpo.
   * @throws {ApiError}
   */
  async function request(path, { method = 'GET', body, token } = {}) {
    const headers = {}
    if (body !== undefined) headers['Content-Type'] = 'application/json'
    if (token) headers.Authorization = `Bearer ${token}`

    let response
    try {
      // `watchRequest` só observa: se a chamada demorar, a interface avisa que o
      // servidor está acordando.
      response = await watchRequest(
        fetchFn(`${root}${path}`, {
          method,
          headers,
          body: body === undefined ? undefined : JSON.stringify(body),
        }),
      )
    } catch {
      throw new ApiError(NETWORK_MESSAGE, 0)
    }

    const payload = await readJson(response)
    if (!response.ok) {
      throw new ApiError(payload?.message ?? GENERIC_MESSAGE, response.status)
    }
    return payload
  }

  return { request }
}