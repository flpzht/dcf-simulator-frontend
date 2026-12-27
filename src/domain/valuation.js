/**
 * Valor terminal (Gordon), no fim do ano N:
 *   VT = FCFF_N × (1 + g) / (WACC − g)
 *
 * @param {number} lastFcff FCFF do último ano projetado, em R$ milhões.
 * @param {number} wacc Custo médio ponderado de capital (0.12 = 12%).
 * @param {number} g Crescimento na perpetuidade (0.04 = 4%).
 * @returns {number} Valor terminal, em R$ milhões.
 */
export function terminalValue(lastFcff, wacc, g) {
  if (wacc <= g) {
    throw new RangeError('O WACC deve ser maior que o g na perpetuidade.')
  }

  return (lastFcff * (1 + g)) / (wacc - g)
}

/**
 * Fator de desconto de fim de ano: 1 / (1 + WACC)^t.
 *
 * @param {number} wacc Custo médio ponderado de capital.
 * @param {number} year Ano em que o valor é recebido (1 a N).
 * @returns {number} Fator pelo qual o valor futuro é multiplicado.
 */
export function discountFactor(wacc, year) {
  return 1 / (1 + wacc) ** year
}

/**
 * Valor presente de um fluxo recebido no fim do ano t (desconto de fim de ano):
 *   VP = valor / (1 + WACC)^t
 *
 * @param {number} value Valor futuro, em R$ milhões.
 * @param {number} wacc Custo médio ponderado de capital.
 * @param {number} year Ano em que o valor é recebido (1 a N).
 * @returns {number} Valor presente, em R$ milhões.
 */
export function presentValue(value, wacc, year) {
  return value * discountFactor(wacc, year)
}

/**
 * Do FCFF projetado até o valor por ação.
 *
 *   EV           = soma dos VP dos FCFF + VP do valor terminal
 *   Equity Value = EV − dívida líquida
 *   Valor/ação   = Equity Value / número de ações
 *
 * @param {number[]} fcffs FCFF dos anos 1 a N, em R$ milhões.
 * @param {object} inputs
 * @param {number} inputs.wacc Custo médio ponderado de capital.
 * @param {number} inputs.g Crescimento na perpetuidade.
 * @param {number} inputs.netDebt Dívida líquida, em R$ milhões (negativa = caixa líquido).
 * @param {number} inputs.shares Número de ações, em milhões.
 * @returns {object} Resultados do valuation, incluindo o fator de desconto e o
 *   FCFF descontado de cada ano (`discountFactors` e `discountedFcffs`).
 */
export function calculateValuation(fcffs, { wacc, g, netDebt, shares }) {
  if (shares <= 0) {
    throw new RangeError('O número de ações deve ser maior que zero.')
  }

  const lastYear = fcffs.length
  const terminal = terminalValue(fcffs[lastYear - 1], wacc, g)
  const presentValueOfTerminal = presentValue(terminal, wacc, lastYear)
  const discountFactors = fcffs.map((_, index) => discountFactor(wacc, index + 1))
  const discountedFcffs = fcffs.map(
    (fcff, index) => fcff * discountFactors[index],
  )
  const presentValueOfFcffs = discountedFcffs.reduce((sum, value) => sum + value, 0)

  const enterpriseValue = presentValueOfFcffs + presentValueOfTerminal
  const equityValue = enterpriseValue - netDebt

  return {
    discountFactors,
    discountedFcffs,
    terminalValue: terminal,
    presentValueOfTerminal,
    presentValueOfFcffs,
    enterpriseValue,
    equityValue,
    valuePerShare: equityValue / shares,
  }
}