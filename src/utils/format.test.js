import { describe, it, expect } from 'vitest'
import {
  formatNumber,
  formatCurrency,
  formatMillions,
  formatPercent,
  parseDecimal,
  fractionToPoints,
  pointsToFraction,
  formatAccounting,
} from '@/utils/format'

describe('formatação', () => {
  it('formata números no padrão brasileiro', () => {
    expect(formatNumber(1234.5, 1)).toBe('1.234,5')
    expect(formatNumber(0.8929, 4)).toBe('0,8929')
  })

  it('formata valor por ação em reais', () => {
    expect(formatCurrency(23.974)).toBe('R$ 23,97')
  })

  it('formata R$ milhões', () => {
    expect(formatMillions(3326.76)).toBe('R$ 3.327 mi')
  })

  it('formata fração como percentual', () => {
    expect(formatPercent(0.125)).toBe('12,5%')
    expect(formatPercent(0.035)).toBe('3,5%')
  })
})

describe('parseDecimal', () => {
  it('aceita vírgula e ponto como separador decimal', () => {
    expect(parseDecimal('10,5')).toBe(10.5)
    expect(parseDecimal('10.5')).toBe(10.5)
  })

  it('aceita ponto de milhar quando há vírgula', () => {
    expect(parseDecimal('1.234,5')).toBe(1234.5)
  })

  it('aceita números negativos', () => {
    expect(parseDecimal('-2,5')).toBe(-2.5)
  })

  it('devolve null para texto vazio ou inválido', () => {
    expect(parseDecimal('')).toBeNull()
    expect(parseDecimal('   ')).toBeNull()
    expect(parseDecimal('abc')).toBeNull()
    expect(parseDecimal('12abc')).toBeNull()
    expect(parseDecimal('-')).toBeNull()
  })

  it('recusa notações que o Number aceitaria mas ninguém quis digitar', () => {
    expect(parseDecimal('0x10')).toBeNull()
    expect(parseDecimal('1e3')).toBeNull()
    expect(parseDecimal('Infinity')).toBeNull()
  })
})

describe('conversão entre fração e pontos percentuais', () => {
  it('converte fração em pontos sem ruído de ponto flutuante', () => {
    expect(fractionToPoints(0.22)).toBe(22)
    expect(fractionToPoints(0.035)).toBe(3.5)
  })

  it('converte pontos em fração', () => {
    expect(pointsToFraction(12.5)).toBe(0.125)
    expect(pointsToFraction(7.1)).toBe(0.071)
  })

  it('ida e volta devolve o mesmo valor', () => {
    expect(pointsToFraction(fractionToPoints(0.1225))).toBe(0.1225)
  })
})

describe('formatAccounting', () => {
  it('mostra negativos entre parênteses', () => {
    expect(formatAccounting(-44)).toBe('(44,0)')
    expect(formatAccounting(-1234.56)).toBe('(1.234,6)')
  })

  it('mostra positivos e zero sem parênteses', () => {
    expect(formatAccounting(131.46)).toBe('131,5')
    expect(formatAccounting(0)).toBe('0,0')
  })
})