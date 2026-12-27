import { calculateDcf } from '@/domain/dcf'

/** Remove o ruído de ponto flutuante de somas como 0.13 + 0.01. */
const clean = (value) => Number(value.toFixed(8))

/**
 * Variação padrão de cada premissa no tornado, em fração (0.01 = 1 ponto
 * percentual). WACC e g seguem os mesmos passos da tabela de sensibilidade.
 */
export const TORNADO_STEPS = {
  growthRates: 0.02,
  ebitdaMargin: 0.02,
  capexPct: 0.01,
  depreciationPct: 0.01,
  workingCapitalPct: 0.02,
  taxRate: 0.05,
  wacc: 0.01,
  g: 0.005,
}

/** Premissas com o mesmo nome em `assumptions`, exceto o crescimento (lista). */
function shift(assumptions, key, delta) {
  if (key === 'growthRates') {
    return {
      ...assumptions,
      growthRates: assumptions.growthRates.map((rate) => clean(rate + delta)),
    }
  }
  return { ...assumptions, [key]: clean(assumptions[key] + delta) }
}

/** Valor por ação com a premissa deslocada; `null` se o motor recusar o caso. */
function valueWithShift(company, assumptions, key, delta) {
  try {
    return calculateDcf(company, shift(assumptions, key, delta)).valuePerShare
  } catch (error) {
    if (error instanceof RangeError) return null
    throw error
  }
}

/**
 * Gráfico tornado: quanto o valor por ação muda quando uma premissa sobe ou
 * desce um passo, com as demais fixas.
 *
 * Cada barra traz o valor por ação com a premissa um passo abaixo (`down`) e
 * um passo acima (`up`). O crescimento da receita desloca todos os anos juntos.
 * Um lado que o motor recusa (por exemplo, WACC que cairia a g ou menos, ou
 * alíquota abaixo de 0%) vira `null`, e a interface mostra que não se aplica.
 *
 * As barras vêm ordenadas da maior amplitude (`swing`) para a menor. A
 * amplitude é a diferença entre o maior e o menor valor entre o caso base e
 * os lados disponíveis. Empates mantêm a ordem de `TORNADO_STEPS`.
 *
 * @param {object} company Dados da empresa, como em `calculateDcf`.
 * @param {object} assumptions Premissas, como em `calculateDcf`.
 * @param {object} [steps] Passos por premissa, em fração; o que faltar usa `TORNADO_STEPS`.
 * @returns {{
 *   base: number,
 *   bars: { key: string, step: number, down: number|null, up: number|null, swing: number }[]
 * }} `base` é o valor por ação (R$) do caso base.
 * @throws {RangeError} Se o caso base for inválido (ver `calculateDcf`) ou
 *   se algum passo não for maior que zero.
 */
export function buildTornado(company, assumptions, steps = {}) {
  const allSteps = { ...TORNADO_STEPS, ...steps }

  Object.entries(allSteps).forEach(([key, step]) => {
    if (!(step > 0)) {
      throw new RangeError(`O passo de "${key}" deve ser maior que zero.`)
    }
  })

  const base = calculateDcf(company, assumptions).valuePerShare

  const bars = Object.keys(TORNADO_STEPS).map((key) => {
    const step = allSteps[key]
    const down = valueWithShift(company, assumptions, key, -step)
    const up = valueWithShift(company, assumptions, key, step)
    const reached = [base, down, up].filter((value) => value !== null)

    return {
      key,
      step,
      down,
      up,
      swing: Math.max(...reached) - Math.min(...reached),
    }
  })

  // sort é estável: empates ficam na ordem de TORNADO_STEPS
  bars.sort((a, b) => b.swing - a.swing)

  return { base, bars }
}