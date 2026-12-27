import { describe, it, expect } from 'vitest'
import { evaluateNumberText, INVALID_NUMBER_MESSAGE } from '@/hooks/useNumberInput'

const between0and10 = (value) => (value < 0 || value > 10 ? 'fora da faixa' : null)

describe('evaluateNumberText', () => {
  it('lê número válido sem aviso', () => {
    expect(evaluateNumberText('5,5', between0and10)).toEqual({ parsed: 5.5, message: null })
  })

  it('avisa quando o texto não é número', () => {
    expect(evaluateNumberText('abc', between0and10)).toEqual({
      parsed: null,
      message: INVALID_NUMBER_MESSAGE,
    })
  })

  it('não avisa durante a digitação (vazio ou só "-")', () => {
    expect(evaluateNumberText('', between0and10).message).toBeNull()
    expect(evaluateNumberText('  ', between0and10).message).toBeNull()
    expect(evaluateNumberText('-', between0and10).message).toBeNull()
  })

  it('avisa quando o número está fora da faixa, mantendo o valor lido', () => {
    expect(evaluateNumberText('11', between0and10)).toEqual({
      parsed: 11,
      message: 'fora da faixa',
    })
  })

  it('aceita qualquer número quando não há validação', () => {
    expect(evaluateNumberText('-200').message).toBeNull()
  })
})