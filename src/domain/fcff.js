import { projectRevenue } from '@/domain/revenue'

/**
 * Projeta o FCFF dos anos 1 a N, seguindo docs/convencoes.md.
 *
 * Por ano t:
 *   EBITDA = receita × margem EBITDA
 *   EBIT   = EBITDA − depreciação
 *   NOPAT  = EBIT × (1 − alíquota)
 *   FCFF   = NOPAT + depreciação − capex − ΔCG
 * com depreciação, capex e capital de giro (CG) como % da receita,
 * e ΔCG = CG do ano − CG do ano anterior (o ano 0 usa a receita-base).
 *
 * @param {number} baseRevenue Receita do ano 0, em R$ milhões.
 * @param {object} assumptions
 * @param {number[]} assumptions.growthRates Crescimento da receita por ano.
 * @param {number} assumptions.ebitdaMargin Margem EBITDA (0.25 = 25%).
 * @param {number} assumptions.depreciationPct Depreciação, % da receita.
 * @param {number} assumptions.capexPct Capex, % da receita.
 * @param {number} assumptions.workingCapitalPct Capital de giro, % da receita.
 * @param {number} assumptions.taxRate Alíquota de imposto.
 * @returns {object[]} Uma linha por ano projetado, valores em R$ milhões.
 */
export function projectFcff(baseRevenue, assumptions) {
  const {
    growthRates,
    ebitdaMargin,
    depreciationPct,
    capexPct,
    workingCapitalPct,
    taxRate,
  } = assumptions

  const revenues = projectRevenue(baseRevenue, growthRates)
  let previousWorkingCapital = baseRevenue * workingCapitalPct

  return revenues.map((revenue, index) => {
    const ebitda = revenue * ebitdaMargin
    const depreciation = revenue * depreciationPct
    const ebit = ebitda - depreciation
    const nopat = ebit * (1 - taxRate)
    const capex = revenue * capexPct
    const workingCapital = revenue * workingCapitalPct
    const workingCapitalChange = workingCapital - previousWorkingCapital
    const fcff = nopat + depreciation - capex - workingCapitalChange

    previousWorkingCapital = workingCapital

    return {
      year: index + 1,
      revenue,
      ebitda,
      depreciation,
      ebit,
      nopat,
      capex,
      workingCapital,
      workingCapitalChange,
      fcff,
    }
  })
}