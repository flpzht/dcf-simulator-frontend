import { describe, it, expect } from 'vitest'
import { heatLevel } from '@/utils/heatmap'

describe('heatLevel', () => {
  it('põe o menor valor no nível 0 e o maior no último', () => {
    expect(heatLevel(10, 10, 20)).toBe(0)
    expect(heatLevel(20, 10, 20)).toBe(4)
  })

  it('divide o intervalo em faixas iguais', () => {
    // faixas de 2 em 2 entre 10 e 20
    expect(heatLevel(11.9, 10, 20)).toBe(0)
    expect(heatLevel(12, 10, 20)).toBe(1)
    expect(heatLevel(15, 10, 20)).toBe(2)
    expect(heatLevel(17.9, 10, 20)).toBe(3)
    expect(heatLevel(18, 10, 20)).toBe(4)
  })

  it('aceita outro número de níveis', () => {
    expect(heatLevel(15, 10, 20, 3)).toBe(1)
    expect(heatLevel(20, 10, 20, 3)).toBe(2)
  })

  it('usa o nível do meio quando todos os valores são iguais', () => {
    expect(heatLevel(7, 7, 7)).toBe(2)
  })

  it('mantém o resultado dentro dos níveis mesmo com valor fora do intervalo', () => {
    expect(heatLevel(5, 10, 20)).toBe(0)
    expect(heatLevel(99, 10, 20)).toBe(4)
  })
})