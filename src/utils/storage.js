/**
 * Leitura e escrita no armazenamento local do navegador (localStorage).
 *
 * O armazenamento pode não existir (testes, modo restrito) ou falhar
 * (bloqueado pelo usuário, cheio, dados corrompidos). Em qualquer caso estas
 * funções não lançam erro: ler devolve `null` e escrever devolve `false`, e o
 * app segue funcionando só sem salvar.
 */

/** @returns {unknown|null} O valor salvo, ou `null` se não houver ou não for legível. */
export function readStored(key) {
  try {
    const raw = globalThis.localStorage.getItem(key)
    return raw === null ? null : JSON.parse(raw)
  } catch {
    return null
  }
}

/** @returns {boolean} `true` se salvou. */
export function writeStored(key, value) {
  try {
    globalThis.localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

/** @returns {boolean} `true` se o armazenamento aceitou a remoção. */
export function clearStored(key) {
  try {
    globalThis.localStorage.removeItem(key)
    return true
  } catch {
    return false
  }
}