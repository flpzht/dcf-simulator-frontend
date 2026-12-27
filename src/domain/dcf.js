import { projectFcff } from '@/domain/fcff'
import { validateInputs } from '@/domain/validation'
import { calculateValuation } from '@/domain/valuation'

/**
 * Ponto de entrada do motor: da empresa e das premissas até o valor por ação.
 *
 * @param {object} company Dados da empresa (R$ milhões; ações em milhões).
 * @param {number} company.baseRevenue Receita do ano 0.
 * @param {number} company.netDebt Dívida líquida (negativa = caixa líquido).
 * @param {number} company.shares Número de ações.
 * @param {object} assumptions Premissas do painel.
 * @param {number[]} assumptions.growthRates Crescimento da receita por ano.
 * @param {number} assumptions.ebitdaMargin Margem EBITDA.
 * @param {number} assumptions.depreciationPct Depreciação, % da receita.
 * @param {number} assumptions.capexPct Capex, % da receita.
 * @param {number} assumptions.workingCapitalPct Capital de giro, % da receita.
 * @param {number} assumptions.taxRate Alíquota de imposto.
 * @param {number} assumptions.wacc Custo médio ponderado de capital.
 * @param {number} assumptions.g Crescimento na perpetuidade.
 * @returns {object} `projection` (linhas por ano) e os resultados do valuation.
 * @throws {RangeError} Se alguma entrada for inválida (ver `validateInputs`).
 */
export function calculateDcf(company, assumptions) {
  validateInputs(company, assumptions)

  const { baseRevenue, netDebt, shares } = company
  const { wacc, g, ...operating } = assumptions

  const projection = projectFcff(baseRevenue, operating)
  const fcffs = projection.map((row) => row.fcff)
  const valuation = calculateValuation(fcffs, { wacc, g, netDebt, shares })

  return { projection, ...valuation }
}

/**
 * Como `calculateDcf`, mas devolve o erro de validação como dado em vez de
 * lançá-lo. Útil na interface, que mostra o aviso em vez de quebrar a tela
 * (por exemplo, quando o usuário põe WACC menor ou igual ao g).
 *
 * @returns {{ result: object|null, error: string|null }}
 */
export function tryCalculateDcf(company, assumptions) {
  try {
    return { result: calculateDcf(company, assumptions), error: null }
  } catch (error) {
    if (error instanceof RangeError) {
      return { result: null, error: error.message }
    }
    throw error
  }
}