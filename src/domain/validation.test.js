import { describe, it, expect } from 'vitest'
import { validateInputs } from '@/domain/validation'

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

describe('validateInputs', () => {
  it('aceita entradas válidas', () => {
    expect(() => validateInputs(company, assumptions)).not.toThrow()
  })

  it('aceita dívida líquida negativa (caixa líquido) e crescimento negativo', () => {
    expect(() =>
      validateInputs(
        { ...company, netDebt: -200 },
        { ...assumptions, growthRates: [-0.5, 0, 0, 0, 0] },
      ),
    ).not.toThrow()
  })

  it('recusa crescimento igual ou abaixo de -100%, citando o ano', () => {
    const growthRates = [0.1, -1, 0.06, 0.05, 0.04]

    expect(() => validateInputs(company, { ...assumptions, growthRates })).toThrow(
      /ano 2.*-100%/,
    )
    expect(() =>
      validateInputs(company, { ...assumptions, growthRates: [-1.5, 0, 0, 0, 0] }),
    ).toThrow(RangeError)
  })

  it('recusa crescimento que não é número', () => {
    expect(() =>
      validateInputs(company, { ...assumptions, growthRates: [NaN, 0, 0, 0, 0] }),
    ).toThrow(RangeError)
  })

  it('recusa lista de crescimento vazia', () => {
    expect(() => validateInputs(company, { ...assumptions, growthRates: [] })).toThrow(
      RangeError,
    )
  })

  it('recusa receita-base zero ou negativa', () => {
    expect(() => validateInputs({ ...company, baseRevenue: 0 }, assumptions)).toThrow(
      /receita/,
    )
    expect(() => validateInputs({ ...company, baseRevenue: -10 }, assumptions)).toThrow(
      RangeError,
    )
  })

  it('recusa ações zeradas ou negativas', () => {
    expect(() => validateInputs({ ...company, shares: 0 }, assumptions)).toThrow(/ações/)
    expect(() => validateInputs({ ...company, shares: -5 }, assumptions)).toThrow(
      RangeError,
    )
  })

  it('recusa dívida líquida que não é número', () => {
    expect(() => validateInputs({ ...company, netDebt: NaN }, assumptions)).toThrow(
      /dívida líquida/,
    )
  })

  it('aceita margem EBITDA e capital de giro negativos, de empresas reais', () => {
    expect(() =>
      validateInputs(company, {
        ...assumptions,
        ebitdaMargin: -0.15,
        workingCapitalPct: -0.08,
      }),
    ).not.toThrow()
  })

  it.each([
    ['ebitdaMargin', 'margem EBITDA', -1.01],
    ['workingCapitalPct', 'capital de giro', -1.01],
    ['depreciationPct', 'depreciação', -0.01],
    ['capexPct', 'capex', -0.01],
    ['taxRate', 'alíquota', -0.01],
  ])('recusa %s abaixo do mínimo e acima de 100%%', (field, label, below) => {
    expect(() => validateInputs(company, { ...assumptions, [field]: below })).toThrow(
      new RegExp(label),
    )
    expect(() => validateInputs(company, { ...assumptions, [field]: 1.01 })).toThrow(
      RangeError,
    )
  })

  it('recusa WACC zerado ou negativo e g que não é número', () => {
    expect(() => validateInputs(company, { ...assumptions, wacc: 0 })).toThrow(/WACC/)
    expect(() => validateInputs(company, { ...assumptions, g: NaN })).toThrow(/g na/)
  })
})