/**
 * Formatação de números no padrão brasileiro (1.234,5).
 * Os valores do motor ficam em R$ milhões, e percentuais como fração (0.12 = 12%).
 */

function numberFormat(digits) {
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })
}

/** 1234.5 → "1.234,5" */
export function formatNumber(value, digits = 1) {
  return numberFormat(digits).format(value)
}

/** 23.974 → "R$ 23,97" (valor por ação, em reais) */
export function formatCurrency(value, digits = 2) {
  return `R$ ${formatNumber(value, digits)}`
}

/** 3326.76 → "R$ 3.327 mi" (R$ milhões) */
export function formatMillions(value, digits = 0) {
  return `R$ ${formatNumber(value, digits)} mi`
}

/** 0.125 → "12,5%" (recebe a fração, devolve percentual) */
export function formatPercent(fraction, digits = 1) {
  return `${formatNumber(fraction * 100, digits)}%`
}

/**
 * Lê o texto digitado pelo usuário. Aceita vírgula ou ponto decimal
 * ("10,5" ou "10.5") e ponto como separador de milhar quando há vírgula
 * ("1.234,5"). Devolve null se o texto não for um número.
 */
export function parseDecimal(text) {
  const trimmed = String(text).trim()
  if (!/^[+-]?[\d.,]+$/.test(trimmed)) return null

  const normalized = trimmed.includes(',')
    ? trimmed.replace(/\./g, '').replace(',', '.')
    : trimmed
  const value = Number(normalized)

  return Number.isFinite(value) ? value : null
}

/** 0.125 → 12.5 (fração para pontos percentuais, sem ruído de ponto flutuante) */
export function fractionToPoints(fraction) {
  return Number((fraction * 100).toFixed(4))
}

/** 12.5 → 0.125 (pontos percentuais para fração) */
export function pointsToFraction(points) {
  return Number((points / 100).toFixed(8))
}

/** 44 → "44,0"; -44 → "(44,0)" (negativos entre parênteses, como nas planilhas) */
export function formatAccounting(value, digits = 1) {
  const text = formatNumber(Math.abs(value), digits)
  return value < 0 ? `(${text})` : text
}