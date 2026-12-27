import { describe, it, expect } from 'vitest'
import {
  terminalValue,
  presentValue,
  discountFactor,
  calculateValuation,
} from '@/domain/valuation'

// FCFF de exemplo (R$ milhões), os mesmos de fcff.test.js.
const fcffs = [131.46, 143.9768, 154.815408, 163.744178, 171.553226]
const inputs = { wacc: 0.12, g: 0.04, netDebt: 300, shares: 100 }

describe('terminalValue', () => {
  it('aplica Gordon: FCFF × (1 + g) / (WACC − g)', () => {
    expect(terminalValue(171.553226, 0.12, 0.04)).toBeCloseTo(2230.1919, 3)
  })

  it('recusa WACC igual ao g', () => {
    expect(() => terminalValue(100, 0.05, 0.05)).toThrow(RangeError)
  })

  it('recusa WACC menor que o g', () => {
    expect(() => terminalValue(100, 0.03, 0.05)).toThrow(RangeError)
  })
})

describe('presentValue', () => {
  it('desconta no fim do ano t: valor / (1 + WACC)^t', () => {
    expect(presentValue(100, 0.12, 3)).toBeCloseTo(71.178025, 5)
  })

  it('no ano 1, divide por (1 + WACC)', () => {
    expect(presentValue(112, 0.12, 1)).toBeCloseTo(100, 8)
  })
})

describe('discountFactor', () => {
  it('é 1 / (1 + WACC)^t', () => {
    expect(discountFactor(0.12, 1)).toBeCloseTo(0.892857, 6)
    expect(discountFactor(0.12, 5)).toBeCloseTo(0.567427, 6)
  })
})

describe('calculateValuation', () => {
  const result = calculateValuation(fcffs, inputs)

  it('calcula valor terminal e seu valor presente', () => {
    expect(result.terminalValue).toBeCloseTo(2230.1919, 3)
    expect(result.presentValueOfTerminal).toBeCloseTo(1265.4708, 3)
  })

  it('soma o valor presente dos FCFF dos anos 1 a 5', () => {
    expect(result.presentValueOfFcffs).toBeCloseTo(543.7533, 3)
  })

  it('devolve o fator de desconto e o FCFF descontado de cada ano', () => {
    expect(result.discountFactors).toHaveLength(5)
    expect(result.discountedFcffs).toHaveLength(5)
    expect(result.discountFactors[0]).toBeCloseTo(0.892857, 6)
    expect(result.discountedFcffs[0]).toBeCloseTo(117.375, 3)
  })

  it('a soma dos FCFF descontados é o valor presente dos fluxos', () => {
    const sum = result.discountedFcffs.reduce((total, value) => total + value, 0)

    expect(sum).toBeCloseTo(result.presentValueOfFcffs, 8)
  })

  it('calcula EV, Equity Value e valor por ação', () => {
    expect(result.enterpriseValue).toBeCloseTo(1809.2241, 3)
    expect(result.equityValue).toBeCloseTo(1509.2241, 3)
    expect(result.valuePerShare).toBeCloseTo(15.0922, 3)
  })

  it('aceita dívida líquida negativa (caixa maior que a dívida)', () => {
    const withCash = calculateValuation(fcffs, { ...inputs, netDebt: -200 })

    expect(withCash.equityValue).toBeCloseTo(2009.2241, 3)
    expect(withCash.equityValue).toBeGreaterThan(withCash.enterpriseValue)
  })

  it('recusa WACC menor ou igual ao g', () => {
    expect(() => calculateValuation(fcffs, { ...inputs, wacc: 0.04 })).toThrow(RangeError)
  })

  it('recusa número de ações zero ou negativo', () => {
    expect(() => calculateValuation(fcffs, { ...inputs, shares: 0 })).toThrow(RangeError)
    expect(() => calculateValuation(fcffs, { ...inputs, shares: -5 })).toThrow(RangeError)
  })
})