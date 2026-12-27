import { describe, it, expect } from 'vitest'
import comparables from '@/data/comparables.json'

describe('comparáveis de exemplo', () => {
  it('são marcados como ilustrativos', () => {
    expect(comparables.illustrative).toBe(true)
  })

  it('têm nome e múltiplo EV/EBITDA positivo', () => {
    expect(comparables.companies.length).toBeGreaterThanOrEqual(3)
    comparables.companies.forEach((company) => {
      expect(company.name).toBeTruthy()
      expect(company.evEbitda).toBeGreaterThan(0)
    })
  })
})