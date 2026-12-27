import { describe, it, expect } from 'vitest'
import { calculateDcf, tryCalculateDcf } from '@/domain/dcf'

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

describe('calculateDcf', () => {
  const result = calculateDcf(company, assumptions)

  it('devolve a projeção de 5 anos junto dos resultados', () => {
    expect(result.projection).toHaveLength(5)
    expect(result.projection[4].fcff).toBeCloseTo(171.553226, 5)
  })

  it('encadeia projeção e valuation até o valor por ação', () => {
    expect(result.enterpriseValue).toBeCloseTo(1809.2241, 3)
    expect(result.equityValue).toBeCloseTo(1509.2241, 3)
    expect(result.valuePerShare).toBeCloseTo(15.0922, 3)
  })

  it('inclui fatores de desconto e FCFF descontados, um por ano', () => {
    expect(result.discountFactors).toHaveLength(5)
    expect(result.discountedFcffs).toHaveLength(5)
  })

  it('propaga o erro quando o WACC não é maior que o g', () => {
    expect(() => calculateDcf(company, { ...assumptions, wacc: 0.04 })).toThrow(RangeError)
  })

  it('recusa crescimento de -100% ou menos, que deixaria a receita negativa', () => {
    const growthRates = [-1.5, 0.08, 0.06, 0.05, 0.04]

    expect(() => calculateDcf(company, { ...assumptions, growthRates })).toThrow(RangeError)
  })

  it('maior WACC reduz o valor por ação', () => {
    const higher = calculateDcf(company, { ...assumptions, wacc: 0.14 })

    expect(higher.valuePerShare).toBeLessThan(result.valuePerShare)
  })
})

describe('tryCalculateDcf', () => {
  it('devolve a mensagem de erro quando uma premissa é inválida', () => {
    const { result, error } = tryCalculateDcf(company, { ...assumptions, taxRate: 1.5 })

    expect(result).toBeNull()
    expect(error).toMatch(/alíquota/)
  })

  it('devolve o resultado e erro nulo quando as entradas são válidas', () => {
    const { result, error } = tryCalculateDcf(company, assumptions)

    expect(error).toBeNull()
    expect(result.valuePerShare).toBeCloseTo(15.0922, 3)
  })

  it('devolve a mensagem de erro, sem lançar, quando o WACC não é maior que o g', () => {
    const { result, error } = tryCalculateDcf(company, { ...assumptions, wacc: 0.03 })

    expect(result).toBeNull()
    expect(error).toMatch(/WACC/)
  })
})