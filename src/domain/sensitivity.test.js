import { describe, it, expect } from 'vitest'
import { calculateDcf } from '@/domain/dcf'
import { buildSensitivityGrid } from '@/domain/sensitivity'

const company = { baseRevenue: 1000, netDebt: 300, shares: 100 }
const assumptions = {
  growthRates: [0.1, 0.08, 0.06, 0.05, 0.04],
  ebitdaMargin: 0.25,
  depreciationPct: 0.04,
  capexPct: 0.05,
  workingCapitalPct: 0.1,
  taxRate: 0.34,
  wacc: 0.12,
  g: 0.04,
}

describe('buildSensitivityGrid', () => {
  const grid = buildSensitivityGrid(company, assumptions)

  it('monta uma grade 5 × 5 centrada nas premissas atuais', () => {
    expect(grid.waccs).toEqual([0.1, 0.11, 0.12, 0.13, 0.14])
    expect(grid.gs).toEqual([0.03, 0.035, 0.04, 0.045, 0.05])
    expect(grid.values).toHaveLength(5)
    grid.values.forEach((row) => expect(row).toHaveLength(5))
    expect([grid.baseRow, grid.baseCol]).toEqual([2, 2])
  })

  it('a célula do meio é o valor por ação do caso base', () => {
    const base = calculateDcf(company, assumptions).valuePerShare

    expect(grid.values[2][2]).toBeCloseTo(base, 10)
    expect(grid.values[2][2]).toBeCloseTo(15.0922, 3)
  })

  it('confere com um cálculo independente nas pontas e no meio', () => {
    // valores calculados fora do código, em Python, com as mesmas premissas
    expect(grid.values[0][0]).toBeCloseTo(18.405550713749047, 8) // WACC 10%, g 3%
    expect(grid.values[0][4]).toBeCloseTo(25.101159933884283, 8) // WACC 10%, g 5%
    expect(grid.values[4][0]).toBeCloseTo(10.509404180617253, 8) // WACC 14%, g 3%
    expect(grid.values[4][4]).toBeCloseTo(12.561389662619385, 8) // WACC 14%, g 5%
    expect(grid.values[2][1]).toBeCloseTo(14.29058490745229, 8) // WACC 12%, g 3,5%
  })

  it('o valor cai quando o WACC sobe e sobe quando o g sobe', () => {
    for (let j = 0; j < 5; j += 1) {
      for (let i = 1; i < 5; i += 1) {
        expect(grid.values[i][j]).toBeLessThan(grid.values[i - 1][j])
      }
    }
    for (let i = 0; i < 5; i += 1) {
      for (let j = 1; j < 5; j += 1) {
        expect(grid.values[i][j]).toBeGreaterThan(grid.values[i][j - 1])
      }
    }
  })

  it('aceita outro tamanho ímpar, como 7 × 7', () => {
    const big = buildSensitivityGrid(company, assumptions, { size: 7 })

    expect(big.values).toHaveLength(7)
    expect(big.waccs[0]).toBeCloseTo(0.09, 10)
    expect(big.waccs[6]).toBeCloseTo(0.15, 10)
    expect(big.values[3][3]).toBeCloseTo(grid.values[2][2], 10)
    expect([big.baseRow, big.baseCol]).toEqual([3, 3])
  })

  it('aceita outros passos', () => {
    const wide = buildSensitivityGrid(company, assumptions, {
      waccStep: 0.02,
      gStep: 0.01,
    })

    expect(wide.waccs).toEqual([0.08, 0.1, 0.12, 0.14, 0.16])
    expect(wide.gs).toEqual([0.02, 0.03, 0.04, 0.05, 0.06])
  })

  it('devolve null nos pares em que o WACC não é maior que o g', () => {
    const tight = buildSensitivityGrid(company, { ...assumptions, wacc: 0.05, g: 0.04 })

    // WACC 3% com g 5%: inválido; WACC 3% com g 3%: igual, também inválido
    expect(tight.values[0][4]).toBeNull()
    expect(tight.values[0][0]).toBeNull()
    // WACC 7% com g 3%: válido
    expect(tight.values[4][0]).toBeGreaterThan(0)
  })

  it('devolve null onde o WACC cairia a zero ou menos', () => {
    const low = buildSensitivityGrid(company, { ...assumptions, wacc: 0.01, g: 0 })

    expect(low.waccs[0]).toBeCloseTo(-0.01, 10)
    low.values[0].forEach((value) => expect(value).toBeNull())
    low.values[1].forEach((value) => expect(value).toBeNull()) // WACC 0%
    expect(low.values[2][2]).toBeGreaterThan(0) // WACC 1% com g 0%: válido
  })

  it('recusa tamanho par, zero, negativo ou fracionário', () => {
    for (const size of [4, 0, -3, 2.5]) {
      expect(() => buildSensitivityGrid(company, assumptions, { size })).toThrow(
        RangeError,
      )
    }
  })

  it('recusa passos zerados ou negativos', () => {
    expect(() => buildSensitivityGrid(company, assumptions, { waccStep: 0 })).toThrow(
      RangeError,
    )
    expect(() => buildSensitivityGrid(company, assumptions, { gStep: -0.01 })).toThrow(
      RangeError,
    )
  })

  it('não altera as premissas recebidas', () => {
    const copy = structuredClone(assumptions)
    buildSensitivityGrid(company, assumptions)

    expect(assumptions).toEqual(copy)
  })

  it('lança erro (e não devolve grade de nulls) quando outras entradas são inválidas', () => {
    expect(() =>
      buildSensitivityGrid({ ...company, baseRevenue: 0 }, assumptions),
    ).toThrow(/receita/)
    expect(() =>
      buildSensitivityGrid(company, { ...assumptions, growthRates: [-1, 0, 0, 0, 0] }),
    ).toThrow(/crescimento/)
    expect(() =>
      buildSensitivityGrid(company, { ...assumptions, taxRate: 1.5 }),
    ).toThrow(/alíquota/)
  })
})