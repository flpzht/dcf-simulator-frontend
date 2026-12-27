/**
 * Validação das entradas do motor. Recusa, com mensagem clara em português,
 * valores que não têm significado financeiro (receita negativa, ações zeradas,
 * percentuais fora de faixa etc.). O WACC maior que o g é checado
 * no cálculo do valor terminal.
 */

const isNumber = (value) => typeof value === 'number' && Number.isFinite(value)

function requireBetween(value, min, label) {
  if (!isNumber(value) || value < min || value > 1) {
    throw new RangeError(
      `${label} deve estar entre ${min * 100}% e 100%.`,
    )
  }
}

/**
 * @param {{ baseRevenue: number, netDebt: number, shares: number }} company
 * @param {object} assumptions Premissas, no formato de `calculateDcf`.
 * @throws {RangeError} Na primeira entrada inválida encontrada.
 */
export function validateInputs(company, assumptions) {
  const { baseRevenue, netDebt, shares } = company
  const {
    growthRates,
    ebitdaMargin,
    depreciationPct,
    capexPct,
    workingCapitalPct,
    taxRate,
    wacc,
    g,
  } = assumptions

  if (!isNumber(baseRevenue) || baseRevenue <= 0) {
    throw new RangeError('A receita do ano-base deve ser maior que zero.')
  }
  if (!isNumber(netDebt)) {
    throw new RangeError('A dívida líquida deve ser um número.')
  }
  if (!isNumber(shares) || shares <= 0) {
    throw new RangeError('O número de ações deve ser maior que zero.')
  }

  if (!Array.isArray(growthRates) || growthRates.length === 0) {
    throw new RangeError('Informe o crescimento da receita de cada ano.')
  }
  growthRates.forEach((rate, index) => {
    // Com -100% a receita zera; abaixo disso ficaria negativa.
    if (!isNumber(rate) || rate <= -1) {
      throw new RangeError(
        `O crescimento do ano ${index + 1} deve ser maior que -100%.`,
      )
    }
  })

  // Margem EBITDA e capital de giro podem ser negativos em empresas reais
  // (prejuízo operacional; supermercados com giro negativo).
  requireBetween(ebitdaMargin, -1, 'A margem EBITDA')
  requireBetween(workingCapitalPct, -1, 'O capital de giro')
  requireBetween(depreciationPct, 0, 'A depreciação')
  requireBetween(capexPct, 0, 'O capex')
  requireBetween(taxRate, 0, 'A alíquota de imposto')

  if (!isNumber(wacc) || wacc <= 0) {
    throw new RangeError('O WACC deve ser maior que zero.')
  }
  if (!isNumber(g)) {
    throw new RangeError('O g na perpetuidade deve ser um número.')
  }
}