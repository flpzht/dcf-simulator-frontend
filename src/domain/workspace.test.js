import { describe, it, expect } from 'vitest'
import { SCENARIO_IDS } from '@/domain/scenarios'
import {
  WORKSPACE_VERSION,
  createWorkspace,
  parseWorkspace,
} from '@/domain/workspace'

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
  optimistic: { wacc: -0.01 },
  pessimistic: { wacc: 0.01 },
}

const template = createWorkspace(company, base, adjustments)
/** Passa pelo JSON, como acontece ao salvar e ler do armazenamento. */
const roundTrip = (value) => JSON.parse(JSON.stringify(value))

describe('createWorkspace', () => {
  it('reúne empresa, os três cenários e o cenário ativo (base)', () => {
    expect(template.version).toBe(WORKSPACE_VERSION)
    expect(template.company).toEqual(company)
    expect(Object.keys(template.scenarios)).toEqual(SCENARIO_IDS)
    expect(template.activeId).toBe('base')
  })

  it('aplica os deslocamentos aos cenários', () => {
    expect(template.scenarios.optimistic.wacc).toBe(0.11)
    expect(template.scenarios.pessimistic.wacc).toBe(0.13)
    expect(template.scenarios.base).toEqual(base)
  })

  it('não compartilha objetos com os dados recebidos', () => {
    expect(template.company).not.toBe(company)
    expect(template.scenarios.base.growthRates).not.toBe(base.growthRates)
  })
})

describe('parseWorkspace', () => {
  it('aceita o que foi salvo e lido de volta (ida e volta pelo JSON)', () => {
    const edited = createWorkspace(company, base, adjustments)
    edited.activeId = 'pessimistic'
    edited.scenarios.optimistic.growthRates[2] = 0.09
    edited.company.netDebt = 250

    expect(parseWorkspace(roundTrip(edited), template)).toEqual(edited)
  })

  it('devolve uma cópia, sem compartilhar objetos com os dados lidos', () => {
    const data = roundTrip(template)
    const parsed = parseWorkspace(data, template)

    expect(parsed.scenarios.base.growthRates).not.toBe(data.scenarios.base.growthRates)
    expect(parsed.company).not.toBe(data.company)
  })

  it('recusa campo a mais na empresa, mas ignora campo a mais no nível de cima', () => {
    const extraInCompany = roundTrip(template)
    extraInCompany.company.apelido = 'x'
    const extraTopLevel = { ...roundTrip(template), intruso: { a: 1 } }

    expect(parseWorkspace(extraInCompany, template)).toBeNull()
    expect(parseWorkspace(extraTopLevel, template)).toEqual(template)
    expect(parseWorkspace(extraTopLevel, template)).not.toHaveProperty('intruso')
  })

  it.each([
    ['nada', null],
    ['texto', 'oi'],
    ['número', 42],
    ['lista', []],
    ['objeto vazio', {}],
  ])('recusa dados que não são uma área de trabalho (%s)', (_name, data) => {
    expect(parseWorkspace(data, template)).toBeNull()
  })

  it('recusa outra versão do formato', () => {
    expect(parseWorkspace({ ...roundTrip(template), version: 0 }, template)).toBeNull()
    expect(parseWorkspace({ ...roundTrip(template), version: 2 }, template)).toBeNull()
  })

  it('recusa cenário ativo desconhecido', () => {
    expect(parseWorkspace({ ...roundTrip(template), activeId: 'extra' }, template)).toBeNull()
    expect(parseWorkspace({ ...roundTrip(template), activeId: undefined }, template)).toBeNull()
  })

  it('recusa quando falta um cenário ou sobra outro', () => {
    const missing = roundTrip(template)
    delete missing.scenarios.pessimistic
    const extra = roundTrip(template)
    extra.scenarios.extra = extra.scenarios.base

    expect(parseWorkspace(missing, template)).toBeNull()
    expect(parseWorkspace(extra, template)).toBeNull()
  })

  it('recusa quando falta uma premissa ou a empresa está incompleta', () => {
    const noWacc = roundTrip(template)
    delete noWacc.scenarios.base.wacc
    const noShares = roundTrip(template)
    delete noShares.company.shares

    expect(parseWorkspace(noWacc, template)).toBeNull()
    expect(parseWorkspace(noShares, template)).toBeNull()
  })

  it('recusa valores que não são números finitos', () => {
    const asText = roundTrip(template)
    asText.scenarios.base.wacc = '0.12'
    const infinite = roundTrip(template)
    infinite.company.shares = null // Infinity vira null no JSON
    const nan = { ...roundTrip(template) }
    nan.scenarios.base.g = Number.NaN

    expect(parseWorkspace(asText, template)).toBeNull()
    expect(parseWorkspace(infinite, template)).toBeNull()
    expect(parseWorkspace(nan, template)).toBeNull()
  })

  it('recusa crescimento com número de anos diferente ou com valor inválido', () => {
    const short = roundTrip(template)
    short.scenarios.base.growthRates = [0.1, 0.1]
    const withText = roundTrip(template)
    withText.scenarios.optimistic.growthRates[1] = 'x'
    const notList = roundTrip(template)
    notList.scenarios.base.growthRates = 0.1

    expect(parseWorkspace(short, template)).toBeNull()
    expect(parseWorkspace(withText, template)).toBeNull()
    expect(parseWorkspace(notList, template)).toBeNull()
  })

  it('aceita valores que o motor recusará (formato certo, WACC menor que g)', () => {
    const odd = roundTrip(template)
    odd.scenarios.base.wacc = 0.03

    expect(parseWorkspace(odd, template)).not.toBeNull()
  })

  it('recusa dados salvos de um modelo com outras premissas', () => {
    const olderModel = roundTrip(template)
    delete olderModel.scenarios.base.g
    delete olderModel.scenarios.optimistic.g
    delete olderModel.scenarios.pessimistic.g

    expect(parseWorkspace(olderModel, template)).toBeNull()
  })
})