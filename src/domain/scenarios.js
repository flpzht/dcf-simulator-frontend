import { tryCalculateDcf } from '@/domain/dcf'

/** Cenários que existem nesta versão, na ordem em que aparecem na tela. */
export const SCENARIO_IDS = ['base', 'optimistic', 'pessimistic']

/** Remove o ruído de ponto flutuante de somas como 0.12 + 0.01. */
const clean = (value) => Number(value.toFixed(8))

/**
 * Soma deslocamentos (em fração, 0.01 = 1 ponto percentual) às premissas.
 * O deslocamento do crescimento da receita vale para cada um dos anos.
 *
 * Não valida o resultado: um valor fora do aceitável é recusado pelo motor
 * quando o cenário for calculado.
 *
 * @param {object} assumptions Premissas, como em `calculateDcf`.
 * @param {object} [adjustments] Deslocamentos por premissa, ex.: `{ wacc: -0.01 }`.
 * @returns {object} Novas premissas; as recebidas não são alteradas.
 * @throws {RangeError} Se um deslocamento nomear uma premissa que não existe.
 */
export function applyAdjustments(assumptions, adjustments = {}) {
  const adjusted = { ...assumptions, growthRates: [...assumptions.growthRates] }

  Object.entries(adjustments).forEach(([key, delta]) => {
    if (!(key in assumptions)) {
      throw new RangeError(`Premissa desconhecida no ajuste: "${key}".`)
    }
    adjusted[key] =
      key === 'growthRates'
        ? assumptions.growthRates.map((rate) => clean(rate + delta))
        : clean(assumptions[key] + delta)
  })

  return adjusted
}

/**
 * Cenários iniciais: o base é uma cópia das premissas, e os demais partem
 * do base com os deslocamentos de cada um. Depois de criados, são independentes.
 *
 * @param {object} baseAssumptions Premissas do cenário base.
 * @param {object} [adjustments] Deslocamentos por cenário, ex.:
 *   `{ optimistic: { wacc: -0.01 }, pessimistic: { wacc: 0.01 } }`.
 *   Um cenário sem deslocamentos começa igual ao base.
 * @returns {{ base: object, optimistic: object, pessimistic: object }}
 */
export function buildInitialScenarios(baseAssumptions, adjustments = {}) {
  return Object.fromEntries(
    SCENARIO_IDS.map((id) => [
      id,
      applyAdjustments(baseAssumptions, id === 'base' ? {} : adjustments[id]),
    ]),
  )
}

/**
 * Calcula todos os cenários e a diferença de cada um para o base.
 *
 * Um cenário que o motor recusa (WACC menor ou igual ao g, por exemplo) vem
 * com `error` e os valores `null`, sem afetar os outros. A diferença
 * (`deltaVsBase`, em fração: 0.1 = 10% acima do base) só existe quando os
 * dois valores por ação são calculáveis e o do base é positivo; com valor
 * base zero ou negativo, o percentual não tem sentido e vem `null`.
 *
 * @param {object} company Dados da empresa, como em `calculateDcf`.
 * @param {Object<string, object>} scenarios Premissas por id de cenário.
 * @param {string} [baseId] Cenário de referência (padrão `"base"`).
 * @returns {{
 *   baseId: string,
 *   items: {
 *     id: string, error: string|null, enterpriseValue: number|null,
 *     equityValue: number|null, valuePerShare: number|null,
 *     deltaVsBase: number|null
 *   }[]
 * }} `items` segue a ordem de `scenarios`.
 * @throws {RangeError} Se `baseId` não estiver em `scenarios`.
 */
export function compareScenarios(company, scenarios, baseId = 'base') {
  if (!(baseId in scenarios)) {
    throw new RangeError(`O cenário de referência "${baseId}" não existe.`)
  }

  const calculated = Object.entries(scenarios).map(([id, assumptions]) => ({
    id,
    ...tryCalculateDcf(company, assumptions),
  }))
  const baseValue = calculated.find((item) => item.id === baseId).result
    ?.valuePerShare

  const items = calculated.map(({ id, result, error }) => {
    const valuePerShare = result ? result.valuePerShare : null
    const comparable = valuePerShare !== null && baseValue > 0

    return {
      id,
      error,
      enterpriseValue: result ? result.enterpriseValue : null,
      equityValue: result ? result.equityValue : null,
      valuePerShare,
      deltaVsBase: comparable ? valuePerShare / baseValue - 1 : null,
    }
  })

  return { baseId, items }
}

const sameValue = (a, b) =>
  Array.isArray(a)
    ? a.length === b.length && a.every((value, i) => value === b[i])
    : a === b

/**
 * Premissas que não são iguais em todos os cenários (para destacá-las na
 * comparação). Segue a ordem das premissas do primeiro cenário.
 *
 * @param {Object<string, object>} scenarios Premissas por id de cenário.
 * @returns {string[]}
 */
export function differingAssumptions(scenarios) {
  const all = Object.values(scenarios)
  if (all.length === 0) return []

  return Object.keys(all[0]).filter(
    (key) => !all.every((assumptions) => sameValue(assumptions[key], all[0][key])),
  )
}