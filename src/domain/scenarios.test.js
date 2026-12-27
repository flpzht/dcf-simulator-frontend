import { describe, it, expect } from 'vitest'
import {
  SCENARIO_IDS,
  applyAdjustments,
  buildInitialScenarios,
  compareScenarios,
  differingAssumptions,
} from '@/domain/scenarios'

const company = { baseRevenue: 1000, netDebt: 300, shares: 100 }
const base = {
  growthRates: [0.1, 0.08, 0.06, 0.05, 0.04],
  ebitdaMargin: 0.25,
  depreciationPct: 0.04,
  capexPct: 0.05,
  workingCapitalPct: 0.1,
  taxRate: 0.34,
  wacc: 0.12,
  g: 0.04,
}
const adjustments = {
  optimistic: { growthRates: 0.02, ebitdaMargin: 0.02, wacc: -0.01 },
  pessimistic: { growthRates: -0.02, ebitdaMargin: -0.02, wacc: 0.01 },
}

describe('applyAdjustments', () => {
  it('soma o deslocamento a cada premissa e a cada ano do crescimento', () => {
    const adjusted = applyAdjustments(base, adjustments.optimistic)

    expect(adjusted.growthRates).toEqual([0.12, 0.1, 0.08, 0.07, 0.06])
    expect(adjusted.ebitdaMargin).toBe(0.27)
    expect(adjusted.wacc).toBe(0.11)
    expect(adjusted.g).toBe(0.04)
  })

  it('não deixa ruído de ponto flutuante', () => {
    expect(applyAdjustments({ ...base, wacc: 0.13 }, { wacc: 0.01 }).wacc).toBe(0.14)
    expect(applyAdjustments(base, { growthRates: 0.02 }).growthRates[1]).toBe(0.1)
  })

  it('não altera as premissas recebidas', () => {
    const copy = structuredClone(base)

    applyAdjustments(copy, adjustments.pessimistic)

    expect(copy).toEqual(base)
  })

  it('sem deslocamentos devolve uma cópia independente', () => {
    const copy = applyAdjustments(base)

    expect(copy).toEqual(base)
    expect(copy.growthRates).not.toBe(base.growthRates)
  })

  it('recusa um deslocamento de premissa que não existe', () => {
    expect(() => applyAdjustments(base, { margem: 0.01 })).toThrow(RangeError)
  })
})

describe('buildInitialScenarios', () => {
  const scenarios = buildInitialScenarios(base, adjustments)

  it('cria os três cenários, na ordem da tela', () => {
    expect(Object.keys(scenarios)).toEqual(SCENARIO_IDS)
    expect(SCENARIO_IDS).toEqual(['base', 'optimistic', 'pessimistic'])
  })

  it('o base é uma cópia das premissas, sem compartilhar a lista de crescimento', () => {
    expect(scenarios.base).toEqual(base)
    expect(scenarios.base.growthRates).not.toBe(base.growthRates)
  })

  it('otimista e pessimista partem do base com os deslocamentos', () => {
    expect(scenarios.optimistic.wacc).toBe(0.11)
    expect(scenarios.pessimistic.wacc).toBe(0.13)
    expect(scenarios.pessimistic.growthRates).toEqual([0.08, 0.06, 0.04, 0.03, 0.02])
    expect(scenarios.optimistic.g).toBe(base.g)
  })

  it('os cenários são independentes entre si', () => {
    scenarios.optimistic.growthRates[0] = 0.5

    expect(scenarios.base.growthRates[0]).toBe(0.1)
    expect(scenarios.pessimistic.growthRates[0]).toBe(0.08)
  })

  it('cenário sem deslocamentos começa igual ao base', () => {
    const only = buildInitialScenarios(base, { optimistic: { wacc: -0.01 } })

    expect(only.pessimistic).toEqual(base)
  })
})

describe('compareScenarios', () => {
  const scenarios = buildInitialScenarios(base, adjustments)
  const comparison = compareScenarios(company, scenarios)
  const item = (id) => comparison.items.find((entry) => entry.id === id)

  it('segue a ordem dos cenários e indica o de referência', () => {
    expect(comparison.baseId).toBe('base')
    expect(comparison.items.map((entry) => entry.id)).toEqual(SCENARIO_IDS)
  })

  it('confere com um cálculo independente (Python) em cada cenário', () => {
    // valores calculados fora do código, com as mesmas premissas
    expect(item('base').valuePerShare).toBeCloseTo(15.092240615075747, 8)
    expect(item('base').equityValue).toBeCloseTo(1509.2240615075748, 6)
    expect(item('base').enterpriseValue).toBeCloseTo(1809.2240615075748, 6)

    expect(item('optimistic').valuePerShare).toBeCloseTo(21.55950888191015, 8)
    expect(item('optimistic').enterpriseValue).toBeCloseTo(2455.950888191015, 6)

    expect(item('pessimistic').valuePerShare).toBeCloseTo(10.45209500294826, 8)
    expect(item('pessimistic').equityValue).toBeCloseTo(1045.209500294826, 6)
  })

  it('calcula a diferença para o base', () => {
    expect(item('base').deltaVsBase).toBe(0)
    expect(item('optimistic').deltaVsBase).toBeCloseTo(0.4285161118074279, 8)
    expect(item('pessimistic').deltaVsBase).toBeCloseTo(-0.3074524009041051, 8)
  })

  it('cenários válidos não trazem erro', () => {
    comparison.items.forEach((entry) => expect(entry.error).toBeNull())
  })

  it('um cenário que o motor recusa vem com erro e sem valores, sem afetar os outros', () => {
    const broken = { ...scenarios, pessimistic: { ...scenarios.pessimistic, wacc: 0.03 } }
    const result = compareScenarios(company, broken)
    const bad = result.items.find((entry) => entry.id === 'pessimistic')

    expect(bad.error).toEqual(expect.any(String))
    expect(bad.valuePerShare).toBeNull()
    expect(bad.enterpriseValue).toBeNull()
    expect(bad.equityValue).toBeNull()
    expect(bad.deltaVsBase).toBeNull()
    expect(result.items.find((entry) => entry.id === 'optimistic').valuePerShare)
      .toBeCloseTo(21.55950888191015, 8)
  })

  it('com o base inválido, nenhuma diferença é calculada', () => {
    const broken = { ...scenarios, base: { ...scenarios.base, wacc: 0.03 } }
    const result = compareScenarios(company, broken)

    result.items.forEach((entry) => expect(entry.deltaVsBase).toBeNull())
    expect(result.items.find((entry) => entry.id === 'optimistic').valuePerShare)
      .not.toBeNull()
  })

  it('com valor por ação do base zero ou negativo, a diferença não faz sentido (null)', () => {
    const indebted = { ...company, netDebt: 100000 }
    const result = compareScenarios(indebted, scenarios)

    expect(result.items.find((entry) => entry.id === 'base').valuePerShare).toBeLessThan(0)
    result.items.forEach((entry) => expect(entry.deltaVsBase).toBeNull())
  })

  it('recusa um cenário de referência que não existe', () => {
    expect(() => compareScenarios(company, scenarios, 'extra')).toThrow(RangeError)
  })

  it('não altera a empresa nem os cenários recebidos', () => {
    const companyCopy = structuredClone(company)
    const scenariosCopy = structuredClone(scenarios)

    compareScenarios(companyCopy, scenariosCopy)

    expect(companyCopy).toEqual(company)
    expect(scenariosCopy).toEqual(scenarios)
  })
})

describe('differingAssumptions', () => {
  it('lista as premissas que mudam entre cenários, na ordem das premissas', () => {
    const scenarios = buildInitialScenarios(base, adjustments)

    expect(differingAssumptions(scenarios)).toEqual([
      'growthRates',
      'ebitdaMargin',
      'wacc',
    ])
  })

  it('nada difere quando os cenários são iguais', () => {
    expect(differingAssumptions(buildInitialScenarios(base))).toEqual([])
  })

  it('um único ano de crescimento diferente já conta como diferença', () => {
    const scenarios = buildInitialScenarios(base)
    scenarios.optimistic.growthRates[4] = 0.05

    expect(differingAssumptions(scenarios)).toEqual(['growthRates'])
  })

  it('sem cenários, não há diferenças', () => {
    expect(differingAssumptions({})).toEqual([])
  })
})