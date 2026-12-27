/**
 * Comparação do valor do DCF com empresas de nicho parecido, pelo múltiplo
 * EV/EBITDA: serve para o analista conferir se o resultado faz sentido.
 */

/**
 * Mediana de uma lista de números (média dos dois centrais se o tamanho é par).
 *
 * @param {number[]} values
 * @returns {number}
 */
export function median(values) {
  if (values.length === 0) {
    throw new RangeError('A mediana precisa de ao menos um valor.')
  }

  const sorted = [...values].sort((a, b) => a - b)
  const middle = Math.floor(sorted.length / 2)

  return sorted.length % 2 === 0
    ? (sorted[middle - 1] + sorted[middle]) / 2
    : sorted[middle]
}

/**
 * Múltiplo EV/EBITDA implícito no DCF: EV ÷ EBITDA.
 * Devolve null quando o EBITDA ou o EV não é positivo, casos em que o
 * múltiplo não tem interpretação.
 *
 * @param {number} enterpriseValue EV do DCF, em R$ milhões.
 * @param {number} ebitda EBITDA do ano de referência, em R$ milhões.
 * @returns {number|null}
 */
export function impliedMultiple(enterpriseValue, ebitda) {
  return ebitda > 0 && enterpriseValue > 0 ? enterpriseValue / ebitda : null
}

/**
 * Situa o múltiplo do DCF frente ao dos comparáveis.
 *
 * @param {number} multiple Múltiplo EV/EBITDA implícito no DCF.
 * @param {number[]} peerMultiples Múltiplos das empresas comparáveis.
 * @returns {{ median: number, min: number, max: number,
 *   position: 'below' | 'within' | 'above' }}
 *   `position` diz se o DCF está abaixo, dentro ou acima da faixa dos comparáveis.
 */
export function compareToPeers(multiple, peerMultiples) {
  const min = Math.min(...peerMultiples)
  const max = Math.max(...peerMultiples)

  let position = 'within'
  if (multiple < min) position = 'below'
  if (multiple > max) position = 'above'

  return { median: median(peerMultiples), min, max, position }
}