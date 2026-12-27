import { differingAssumptions } from '@/domain/scenarios'
import { formatPercent } from '@/utils/format'

const percent = (fraction) => formatPercent(fraction)

/**
 * Premissas na ordem em que aparecem na comparação, com o nome na tela e o
 * texto de cada valor. O crescimento mostra o ano 1 e o último ano.
 */
const PREMISES = [
  {
    key: 'growthRates',
    label: 'Crescimento (ano 1 a 5)',
    format: (rates) => `${percent(rates[0])} → ${percent(rates[rates.length - 1])}`,
  },
  { key: 'ebitdaMargin', label: 'Margem EBITDA', format: percent },
  { key: 'capexPct', label: 'Capex (% da receita)', format: percent },
  { key: 'depreciationPct', label: 'Depreciação (% da receita)', format: percent },
  { key: 'workingCapitalPct', label: 'Capital de giro (% da receita)', format: percent },
  { key: 'taxRate', label: 'Alíquota de imposto', format: percent },
  { key: 'wacc', label: 'WACC', format: percent },
  { key: 'g', label: 'g na perpetuidade', format: percent },
]

/**
 * Separa as premissas que mudam entre os cenários das que são iguais em todos.
 *
 * @param {Object<string, object>} scenarios Premissas por id de cenário.
 * @returns {{ differing: {key: string, label: string, values: Object<string, string>}[],
 *   equalLabels: string[] }}
 *   `differing` traz o texto de cada valor por cenário; `equalLabels`, só os nomes.
 */
export function buildPremiseRows(scenarios) {
  const differingKeys = new Set(differingAssumptions(scenarios))
  const differing = []
  const equalLabels = []

  for (const { key, label, format } of PREMISES) {
    if (differingKeys.has(key)) {
      const values = {}
      for (const [id, assumptions] of Object.entries(scenarios)) {
        values[id] = format(assumptions[key])
      }
      differing.push({ key, label, values })
    } else {
      equalLabels.push(label)
    }
  }

  return { differing, equalLabels }
}

/**
 * Variação contra o Base como texto: "+40,6%", "-30,0%". Sem valor (cenário
 * inválido ou Base sem valor positivo), "n/d".
 */
export function formatDelta(fraction) {
  if (fraction === null || fraction === undefined) return 'n/d'
  return `${fraction > 0 ? '+' : ''}${formatPercent(fraction)}`
}