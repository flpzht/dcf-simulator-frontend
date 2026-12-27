import { describe, it, expect } from 'vitest'
import { median, impliedMultiple, compareToPeers } from '@/domain/comparison'

describe('median', () => {
  it('devolve o valor central de uma lista de tamanho ímpar', () => {
    expect(median([7.0, 5.4, 6.1])).toBe(6.1)
  })

  it('devolve a média dos dois centrais numa lista de tamanho par', () => {
    expect(median([4, 8, 6, 10])).toBe(7)
  })

  it('não altera a lista recebida', () => {
    const values = [3, 1, 2]
    median(values)

    expect(values).toEqual([3, 1, 2])
  })

  it('recusa lista vazia', () => {
    expect(() => median([])).toThrow(RangeError)
  })
})

describe('impliedMultiple', () => {
  it('divide o EV pelo EBITDA', () => {
    expect(impliedMultiple(1800, 300)).toBeCloseTo(6, 8)
  })

  it('devolve null quando o EBITDA é zero ou negativo', () => {
    expect(impliedMultiple(1800, 0)).toBeNull()
    expect(impliedMultiple(1800, -50)).toBeNull()
  })

  it('devolve null quando o EV é zero ou negativo', () => {
    expect(impliedMultiple(-120, 300)).toBeNull()
    expect(impliedMultiple(0, 300)).toBeNull()
  })
})

describe('compareToPeers', () => {
  const peers = [5.4, 6.1, 7.0]

  it('calcula mediana, mínimo e máximo dos comparáveis', () => {
    const { median: med, min, max } = compareToPeers(6, peers)

    expect(med).toBe(6.1)
    expect(min).toBe(5.4)
    expect(max).toBe(7.0)
  })

  it('diz que o DCF está dentro da faixa', () => {
    expect(compareToPeers(5.6, peers).position).toBe('within')
  })

  it('trata os limites da faixa como dentro', () => {
    expect(compareToPeers(5.4, peers).position).toBe('within')
    expect(compareToPeers(7.0, peers).position).toBe('within')
  })

  it('diz que o DCF está abaixo da faixa', () => {
    expect(compareToPeers(4.9, peers).position).toBe('below')
  })

  it('diz que o DCF está acima da faixa', () => {
    expect(compareToPeers(7.5, peers).position).toBe('above')
  })
})