/**
 * Acompanha chamadas à API que demoram. No plano grátis de hospedagem, a API
 * "dorme" quando fica parada e a primeira chamada pode levar cerca de 1 minuto.
 * Quando uma chamada passa do limite sem resposta, a interface avisa o usuário.
 *
 * É um armazenamento externo simples (assinantes + contador), lido pelo React
 * com `useSyncExternalStore` em `useServerWaking`.
 */

/** Tempo sem resposta, em milissegundos, a partir do qual o aviso aparece. */
export const SLOW_REQUEST_DELAY_MS = 4000

let slowCount = 0
const listeners = new Set()

function emit() {
  listeners.forEach((listener) => listener())
}

/** Há alguma chamada demorando além do limite neste momento? */
export function hasSlowRequest() {
  return slowCount > 0
}

/**
 * @param {() => void} listener Chamada sempre que `hasSlowRequest()` pode ter mudado.
 * @returns {() => void} Função que cancela a assinatura.
 */
export function subscribeSlowRequests(listener) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/**
 * Observa uma chamada em andamento. Se ela passar de `delayMs` sem terminar,
 * conta como demorada até terminar (com sucesso ou erro). Devolve a própria
 * promessa, sem alterar seu resultado.
 *
 * @template T
 * @param {Promise<T>} promise
 * @param {number} [delayMs]
 * @returns {Promise<T>}
 */
export function watchRequest(promise, delayMs = SLOW_REQUEST_DELAY_MS) {
  let slow = false

  const timer = setTimeout(() => {
    slow = true
    slowCount += 1
    emit()
  }, delayMs)

  const finish = () => {
    clearTimeout(timer)
    if (slow) {
      slow = false
      slowCount -= 1
      emit()
    }
  }
  promise.then(finish, finish)

  return promise
}