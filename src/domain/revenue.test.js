import { describe, it, expect } from 'vitest'
import { projectRevenue } from '@/domain/revenue'

describe('projectRevenue', () => {
  it('projeta a receita dos anos 1 a 5 a partir do ano 0', () => {
    const result = projectRevenue(1000, [0.1, 0.08, 0.06, 0.05, 0.04])
    const expected = [1100, 1188, 1259.28, 1322.244, 1375.13376]

    expect(result).toHaveLength(5)
    expected.forEach((value, i) => {
      expect(result[i]).toBeCloseTo(value, 6)
    })
  })

  it('aceita crescimento negativo', () => {
    const result = projectRevenue(1000, [-0.1, 0, 0, 0, 0])

    expect(result[0]).toBeCloseTo(900, 6)
    expect(result[4]).toBeCloseTo(900, 6)
  })

  it('não altera a lista de crescimentos recebida', () => {
    const growth = [0.1, 0.1, 0.1, 0.1, 0.1]
    projectRevenue(1000, growth)

    expect(growth).toEqual([0.1, 0.1, 0.1, 0.1, 0.1])
  })
})