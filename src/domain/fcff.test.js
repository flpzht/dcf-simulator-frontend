import { describe, it, expect } from 'vitest'
import { projectFcff } from '@/domain/fcff'

const assumptions = {
  growthRates: [0.1, 0.08, 0.06, 0.05, 0.04],
  ebitdaMargin: 0.25,
  depreciationPct: 0.04,
  capexPct: 0.05,
  workingCapitalPct: 0.1,
  taxRate: 0.34,
}

// Valores esperados calculados à parte (R$ milhões), para base de 1000.
const expected = [
  { revenue: 1100, ebitda: 275, ebit: 231, nopat: 152.46, wcChange: 10, fcff: 131.46 },
  { revenue: 1188, ebitda: 297, ebit: 249.48, nopat: 164.6568, wcChange: 8.8, fcff: 143.9768 },
  { revenue: 1259.28, ebitda: 314.82, ebit: 264.4488, nopat: 174.536208, wcChange: 7.128, fcff: 154.815408 },
  { revenue: 1322.244, ebitda: 330.561, ebit: 277.67124, nopat: 183.263018, wcChange: 6.2964, fcff: 163.744178 },
  { revenue: 1375.13376, ebitda: 343.78344, ebit: 288.77809, nopat: 190.593539, wcChange: 5.288976, fcff: 171.553226 },
]

describe('projectFcff', () => {
  const rows = projectFcff(1000, assumptions)

  it('devolve uma linha por ano projetado, numeradas de 1 a 5', () => {
    expect(rows).toHaveLength(5)
    expect(rows.map((row) => row.year)).toEqual([1, 2, 3, 4, 5])
  })

  it('calcula receita, EBITDA, EBIT, NOPAT e FCFF de cada ano', () => {
    expected.forEach((exp, i) => {
      expect(rows[i].revenue).toBeCloseTo(exp.revenue, 5)
      expect(rows[i].ebitda).toBeCloseTo(exp.ebitda, 5)
      expect(rows[i].ebit).toBeCloseTo(exp.ebit, 5)
      expect(rows[i].nopat).toBeCloseTo(exp.nopat, 5)
      expect(rows[i].workingCapitalChange).toBeCloseTo(exp.wcChange, 5)
      expect(rows[i].fcff).toBeCloseTo(exp.fcff, 5)
    })
  })

  it('usa a receita-base para o capital de giro do ano 0', () => {
    // CG ano 0 = 100; CG ano 1 = 110; variação = 10
    expect(rows[0].workingCapital).toBeCloseTo(110, 5)
    expect(rows[0].workingCapitalChange).toBeCloseTo(10, 5)
  })

  it('com receita estável, o capital de giro não consome caixa', () => {
    const flat = projectFcff(1000, { ...assumptions, growthRates: [0, 0, 0, 0, 0] })

    flat.forEach((row) => {
      expect(row.workingCapitalChange).toBeCloseTo(0, 8)
    })
  })

  it('libera caixa quando a receita cai (variação negativa do capital de giro)', () => {
    const falling = projectFcff(1000, { ...assumptions, growthRates: [-0.1, 0, 0, 0, 0] })

    expect(falling[0].workingCapitalChange).toBeCloseTo(-10, 5)
  })
})