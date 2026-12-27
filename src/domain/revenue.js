/**
 * Projeta a receita dos anos 1 a N a partir da receita do ano 0.
 * Cada ano multiplica o anterior por (1 + crescimento do ano).
 *
 * @param {number} baseRevenue Receita do ano 0, em R$ milhões.
 * @param {number[]} growthRates Crescimento de cada ano projetado (0.10 = 10%).
 * @returns {number[]} Receita dos anos projetados, em R$ milhões.
 */
export function projectRevenue(baseRevenue, growthRates) {
  const revenues = []
  let previous = baseRevenue

  for (const growth of growthRates) {
    previous = previous * (1 + growth)
    revenues.push(previous)
  }

  return revenues
}