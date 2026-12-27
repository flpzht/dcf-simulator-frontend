import { describe, expect, it } from 'vitest'
import exampleCompany from '@/data/example-company.json'
import { createWorkspace } from '@/domain/workspace'
import { buildPremiseRows, formatDelta } from '@/utils/scenarioTable'

const { scenarios } = createWorkspace(
  exampleCompany.company,
  exampleCompany.assumptions,
  exampleCompany.scenarioAdjustments,
)

describe('buildPremiseRows', () => {
  it('lista só as premissas que mudam, com o texto de cada cenário', () => {
    const { differing } = buildPremiseRows(scenarios)

    expect(differing.map((row) => row.key)).toEqual([
      'growthRates',
      'ebitdaMargin',
      'wacc',
    ])
    expect(differing[0].values).toEqual({
      base: '12,0% → 5,0%',
      optimistic: '14,0% → 7,0%',
      pessimistic: '10,0% → 3,0%',
    })
    expect(differing[1].values).toEqual({
      base: '22,0%',
      optimistic: '24,0%',
      pessimistic: '20,0%',
    })
    expect(differing[2].values).toEqual({
      base: '13,0%',
      optimistic: '12,0%',
      pessimistic: '14,0%',
    })
  })

  it('guarda o nome das premissas iguais nos três cenários', () => {
    expect(buildPremiseRows(scenarios).equalLabels).toEqual([
      'Capex (% da receita)',
      'Depreciação (% da receita)',
      'Capital de giro (% da receita)',
      'Alíquota de imposto',
      'g na perpetuidade',
    ])
  })

  it('quando nada difere, não lista linha nenhuma', () => {
    const same = { base: scenarios.base, optimistic: scenarios.base }
    const { differing, equalLabels } = buildPremiseRows(same)

    expect(differing).toEqual([])
    expect(equalLabels).toHaveLength(8)
  })

  it('destaca o crescimento mesmo quando só os anos do meio mudam', () => {
    const middle = {
      ...scenarios.base,
      growthRates: [0.12, 0.2, 0.08, 0.06, 0.05],
    }
    const { differing } = buildPremiseRows({ base: scenarios.base, other: middle })

    expect(differing.map((row) => row.key)).toEqual(['growthRates'])
  })
})

describe('formatDelta', () => {
  it('põe sinal de + nos ganhos e mantém o - nas perdas', () => {
    expect(formatDelta(0.4059)).toBe('+40,6%')
    expect(formatDelta(-0.3)).toBe('-30,0%')
  })

  it('mostra zero sem sinal', () => {
    expect(formatDelta(0)).toBe('0,0%')
  })

  it('sem valor, n/d', () => {
    expect(formatDelta(null)).toBe('n/d')
    expect(formatDelta(undefined)).toBe('n/d')
  })
})