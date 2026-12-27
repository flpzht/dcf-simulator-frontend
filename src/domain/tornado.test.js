import { describe, it, expect } from 'vitest'
import { calculateDcf } from '@/domain/dcf'
import { buildTornado, TORNADO_STEPS } from '@/domain/tornado'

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

const barOf = (tornado, key) => tornado.bars.find((bar) => bar.key === key)

describe('buildTornado', () => {
  const tornado = buildTornado(company, assumptions)

  it('o caso base é o valor por ação do motor', () => {
    const base = calculateDcf(company, assumptions).valuePerShare

    expect(tornado.base).toBeCloseTo(base, 10)
    expect(tornado.base).toBeCloseTo(15.092240615075747, 8)
  })

  it('tem uma barra para cada premissa', () => {
    expect(tornado.bars.map((bar) => bar.key).sort()).toEqual(
      Object.keys(TORNADO_STEPS).sort(),
    )
  })

  it('confere com um cálculo independente (Python) em cada lado de cada barra', () => {
    // valores calculados fora do código, com as mesmas premissas e os passos padrão
    const expected = {
      growthRates: [13.911018074540877, 16.34326626560222],
      ebitdaMargin: [13.166376542326107, 17.01810468782538],
      capexPct: [16.551228548976983, 13.633252681174506],
      depreciationPct: [14.596184717549322, 15.588296512602165],
      workingCapitalPct: [15.22630945805458, 14.958171772096907],
      taxRate: [16.624177945672045, 13.560303284479444],
      wacc: [17.70742049849979, 13.05889073776546],
      g: [14.29058490745229, 16.000783750382322],
    }

    Object.entries(expected).forEach(([key, [down, up]]) => {
      const bar = barOf(tornado, key)

      expect(bar.down).toBeCloseTo(down, 8)
      expect(bar.up).toBeCloseTo(up, 8)
    })
  })

  it('a amplitude é a distância entre o maior e o menor valor da barra', () => {
    const wacc = barOf(tornado, 'wacc')

    expect(wacc.swing).toBeCloseTo(17.70742049849979 - 13.05889073776546, 8)
  })

  it('ordena da maior amplitude para a menor', () => {
    const swings = tornado.bars.map((bar) => bar.swing)

    expect(swings).toEqual([...swings].sort((a, b) => b - a))
    expect(tornado.bars.map((bar) => bar.key)).toEqual([
      'wacc',
      'ebitdaMargin',
      'taxRate',
      'capexPct',
      'growthRates',
      'g',
      'depreciationPct',
      'workingCapitalPct',
    ])
  })

  it('o crescimento desloca todos os anos juntos', () => {
    const shifted = calculateDcf(company, {
      ...assumptions,
      growthRates: assumptions.growthRates.map((rate) => rate + 0.02),
    }).valuePerShare

    expect(barOf(tornado, 'growthRates').up).toBeCloseTo(shifted, 10)
  })

  it('devolve o passo usado em cada barra', () => {
    expect(barOf(tornado, 'wacc').step).toBe(0.01)
    expect(barOf(tornado, 'g').step).toBe(0.005)
  })

  it('aceita passos personalizados e completa os que faltam com o padrão', () => {
    const custom = buildTornado(company, assumptions, { wacc: 0.02 })

    expect(barOf(custom, 'wacc').step).toBe(0.02)
    expect(barOf(custom, 'g').step).toBe(0.005)
    expect(barOf(custom, 'wacc').down).toBeCloseTo(
      calculateDcf(company, { ...assumptions, wacc: 0.1 }).valuePerShare,
      10,
    )
  })

  it('não altera a empresa nem as premissas recebidas', () => {
    const companyCopy = structuredClone(company)
    const assumptionsCopy = structuredClone(assumptions)

    buildTornado(companyCopy, assumptionsCopy)

    expect(companyCopy).toEqual(company)
    expect(assumptionsCopy).toEqual(assumptions)
  })
})

describe('buildTornado: lados que o motor recusa', () => {
  it('WACC que cairia a g ou menos deixa o lado de baixo como null', () => {
    const near = { ...assumptions, wacc: 0.045, g: 0.04 }
    const bar = barOf(buildTornado(company, near), 'wacc')

    expect(bar.down).toBeNull()
    expect(bar.up).not.toBeNull()
  })

  it('alíquota abaixo de 0% deixa o lado de baixo como null', () => {
    const bar = barOf(
      buildTornado(company, { ...assumptions, taxRate: 0.02 }),
      'taxRate',
    )

    expect(bar.down).toBeNull()
    expect(bar.up).not.toBeNull()
  })

  it('a amplitude usa só o caso base e o lado disponível', () => {
    const near = { ...assumptions, wacc: 0.045, g: 0.04 }
    const tornado = buildTornado(company, near)
    const bar = barOf(tornado, 'wacc')

    expect(bar.swing).toBeCloseTo(Math.abs(bar.up - tornado.base), 10)
  })
})

describe('buildTornado: entradas inválidas', () => {
  it('recusa um caso base inválido (WACC menor ou igual ao g)', () => {
    expect(() =>
      buildTornado(company, { ...assumptions, wacc: 0.04, g: 0.04 }),
    ).toThrow(RangeError)
  })

  it('recusa outra entrada inválida em vez de devolver barras vazias', () => {
    expect(() =>
      buildTornado({ ...company, shares: 0 }, assumptions),
    ).toThrow(RangeError)
  })

  it('recusa passo zero, negativo ou que não é número', () => {
    expect(() => buildTornado(company, assumptions, { wacc: 0 })).toThrow(RangeError)
    expect(() => buildTornado(company, assumptions, { g: -0.01 })).toThrow(RangeError)
    expect(() => buildTornado(company, assumptions, { taxRate: NaN })).toThrow(RangeError)
  })
})