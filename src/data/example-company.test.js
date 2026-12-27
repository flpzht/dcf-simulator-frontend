import { describe, it, expect } from 'vitest'
import exampleCompany from '@/data/example-company.json'
import { calculateDcf } from '@/domain/dcf'
import { applyAdjustments, buildInitialScenarios, compareScenarios } from '@/domain/scenarios'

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

  describe('cenários', () => {
    const { scenarioAdjustments } = exampleCompany

    it('só ajusta premissas que existem', () => {
      Object.values(scenarioAdjustments).forEach((adjustments) =>
        expect(() => applyAdjustments(assumptions, adjustments)).not.toThrow(),
      )
    })

    it('tem ajustes para o otimista e o pessimista, e nenhum para o base', () => {
      expect(Object.keys(scenarioAdjustments).sort()).toEqual(['optimistic', 'pessimistic'])
    })

    it('os três cenários são válidos e ordenados: pessimista < base < otimista', () => {
      const scenarios = buildInitialScenarios(assumptions, scenarioAdjustments)
      const { items } = compareScenarios(company, scenarios)
      const value = (id) => items.find((item) => item.id === id).valuePerShare

      items.forEach((item) => expect(item.error).toBeNull())
      expect(value('pessimistic')).toBeGreaterThan(0)
      expect(value('pessimistic')).toBeLessThan(value('base'))
      expect(value('base')).toBeLessThan(value('optimistic'))
    })
  })
})