import { calculateDcf } from '@/domain/dcf'
import { validateInputs } from '@/domain/validation'

/** Remove o ruído de ponto flutuante de somas como 0.13 + 2 × 0.01. */
const clean = (value) => Number(value.toFixed(8))

/**
 * Tabela de sensibilidade do valor por ação a WACC e g.
 *
 * A grade é quadrada e centrada nas premissas atuais: a célula do meio é o
 * caso base. Cada célula recalcula o DCF inteiro com aquele par WACC e g,
 * mantendo as demais premissas.
 *
 * Pares que o motor recusa (por exemplo, WACC menor ou igual ao g, ou WACC
 * que cairia a zero) viram `null`, e a interface mostra que não se aplicam.
 * Já as entradas inválidas que não dependem do par (receita, crescimento,
 * margens, ações etc.) continuam lançando `RangeError`, como em `calculateDcf`.
 *
 * @param {object} company Dados da empresa, como em `calculateDcf`.
 * @param {object} assumptions Premissas, como em `calculateDcf`.
 * @param {object} [options]
 * @param {number} [options.size] Lado da grade; precisa ser ímpar (padrão 5).
 * @param {number} [options.waccStep] Passo do WACC, em fração (padrão 0.01 = 1 ponto).
 * @param {number} [options.gStep] Passo do g, em fração (padrão 0.005 = 0,5 ponto).
 * @returns {{
 *   waccs: number[], gs: number[], values: (number|null)[][],
 *   baseRow: number, baseCol: number
 * }} `values[i][j]` é o valor por ação (R$) com `waccs[i]` e `gs[j]`.
 *   `baseRow` e `baseCol` apontam a célula do caso base.
 * @throws {RangeError} Se o tamanho, os passos ou as demais entradas forem inválidos.
 */
export function buildSensitivityGrid(
  company,
  assumptions,
  { size = 5, waccStep = 0.01, gStep = 0.005 } = {},
) {
  if (!Number.isInteger(size) || size < 1 || size % 2 === 0) {
    throw new RangeError('O tamanho da grade deve ser um inteiro ímpar.')
  }
  if (!(waccStep > 0) || !(gStep > 0)) {
    throw new RangeError('Os passos de WACC e g devem ser maiores que zero.')
  }

  // WACC e g de referência só para checar o resto das entradas uma vez.
  validateInputs(company, { ...assumptions, wacc: 0.1, g: 0 })

  const middle = (size - 1) / 2
  const axis = (center, step) =>
    Array.from({ length: size }, (_, i) => clean(center + (i - middle) * step))

  const waccs = axis(assumptions.wacc, waccStep)
  const gs = axis(assumptions.g, gStep)

  const values = waccs.map((wacc) =>
    gs.map((g) => {
      try {
        return calculateDcf(company, { ...assumptions, wacc, g }).valuePerShare
      } catch (error) {
        if (error instanceof RangeError) return null
        throw error
      }
    }),
  )

  return { waccs, gs, values, baseRow: middle, baseCol: middle }
}