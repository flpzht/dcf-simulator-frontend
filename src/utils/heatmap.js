/**
 * Nível de cor de um valor num mapa de calor com níveis discretos.
 * Divide o intervalo [min, max] em `levels` faixas iguais: 0 é a faixa dos
 * menores valores e `levels - 1` a dos maiores. Com poucos níveis, cada cor
 * pode ter o texto escolhido à mão, com contraste garantido.
 *
 * @param {number} value
 * @param {number} min Menor valor da tabela.
 * @param {number} max Maior valor da tabela.
 * @param {number} [levels] Quantidade de faixas (padrão 5).
 * @returns {number} Inteiro de 0 a `levels - 1`.
 */
export function heatLevel(value, min, max, levels = 5) {
  if (max === min) return Math.floor(levels / 2)

  const position = (value - min) / (max - min)

  return Math.min(levels - 1, Math.max(0, Math.floor(position * levels)))
}