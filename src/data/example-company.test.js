import { describe, it, expect } from 'vitest'
import exampleCompany from '@/data/example-company.json'
import { calculateDcf } from '@/domain/dcf'

describe('empresa de exemplo', () => {
  const { company, assumptions } = exampleCompany

  it('é marcada como ilustrativa', () => {
    expect(exampleCompany.illustrative).toBe(true)
  })

  it('tem cinco crescimentos, um por ano projetado', () => {
    expect(assumptions.growthRates).toHaveLength(5)
  })

  it('tem WACC maior que g, como exige o valor terminal', () => {
    expect(assumptions.wacc).toBeGreaterThan(assumptions.g)
  })

  it('gera um valuation positivo no motor de cálculo', () => {
    const result = calculateDcf(company, assumptions)

    expect(result.enterpriseValue).toBeGreaterThan(0)
    expect(result.valuePerShare).toBeGreaterThan(0)
  })
})