import { formatCurrency, formatNumber, fractionToPoints } from '@/utils/format'
import './TornadoChart.css'

const LABELS = {
  growthRates: 'Crescimento da receita',
  ebitdaMargin: 'Margem EBITDA',
  capexPct: 'Capex',
  depreciationPct: 'Depreciação',
  workingCapitalPct: 'Capital de giro',
  taxRate: 'Alíquota de imposto',
  wacc: 'WACC',
  g: 'g na perpetuidade',
}

/** Metade da trilha reservada para a barra mais longa; o resto abriga o valor. */
const MAX_BAR_SHARE = 50

/** 0.005 → "0,5 ponto"; 0.02 → "2 pontos" */
function pointsText(step) {
  const points = fractionToPoints(step)
  const digits = Number.isInteger(points) ? 0 : 1

  return `${formatNumber(points, digits)} ${points <= 1 ? 'ponto' : 'pontos'}`
}

/** Em que lado da linha central cada ponta da barra fica (menor à esquerda). */
function sideOf(kind, value, base) {
  if (value === null) return kind === 'down' ? 'left' : 'right'
  return value < base ? 'left' : 'right'
}

/** Texto de cada ponta: o valor em R$ ou "n/d" quando o motor recusou o caso. */
function valueText(value) {
  return value === null ? 'n/d' : formatCurrency(value)
}

/** Frase para o leitor de tela, já que o desenho em si fica escondido dele. */
function spokenText(bar) {
  const side = (word, value) =>
    value === null
      ? `com ${word} de ${pointsText(bar.step)}, não se aplica`
      : `com ${word} de ${pointsText(bar.step)}, ${formatCurrency(value)}`

  return `${LABELS[bar.key]}: ${side('queda', bar.down)}; ${side('alta', bar.up)}.`
}

/**
 * Tornado: o efeito, no valor por ação, de subir ou descer um passo em cada
 * premissa. A linha central é o caso base; valor menor fica à esquerda e
 * maior, à direita. Todas as barras usam a mesma escala.
 */
function TornadoChart({ tornado }) {
  const { base, bars } = tornado
  const deltas = bars.flatMap((bar) =>
    [bar.down, bar.up]
      .filter((value) => value !== null)
      .map((value) => Math.abs(value - base)),
  )
  const largest = Math.max(...deltas)

  return (
    <section className="tornado-chart" aria-labelledby="tornado-chart-title">
      <header className="tornado-chart__header">
        <h2 id="tornado-chart-title" className="tornado-chart__title">
          Tornado: o que mais move o valor
        </h2>
        <p className="tornado-chart__subtitle">
          Valor por ação (R$) quando uma premissa muda e as outras ficam como
          estão. Linha central: caso base, {formatCurrency(base)}.
        </p>
      </header>

      <ul className="tornado-chart__list">
        {bars.map((bar) => (
          <li key={bar.key} className="tornado-chart__item">
            <span className="tornado-chart__name" aria-hidden="true">
              {LABELS[bar.key]}
              <span className="tornado-chart__step">
                {' '}
                (±{pointsText(bar.step)})
              </span>
            </span>
            <span className="tornado-chart__sr">{spokenText(bar)}</span>
            <div className="tornado-chart__plot" aria-hidden="true">
              <span className="tornado-chart__axis" />
              <Side kind="down" value={bar.down} base={base} largest={largest} />
              <Side kind="up" value={bar.up} base={base} largest={largest} />
            </div>
            <Values bar={bar} base={base} />
          </li>
        ))}
      </ul>

      <ul className="tornado-chart__legend">
        <li className="tornado-chart__legend-item">
          <span className="tornado-chart__swatch tornado-chart__swatch--down" />
          Premissa cai um passo
        </li>
        <li className="tornado-chart__legend-item">
          <span className="tornado-chart__swatch tornado-chart__swatch--up" />
          Premissa sobe um passo
        </li>
      </ul>
    </section>
  )
}

/**
 * Valores em linha própria, embaixo da barra. Só aparece quando o cartão é
 * estreito (ver o CSS), porque ali não há espaço ao lado das barras.
 */
function Values({ bar, base }) {
  const ends = [
    { kind: 'down', value: bar.down },
    { kind: 'up', value: bar.up },
  ]
  const textOn = (side) =>
    ends
      .filter((end) => sideOf(end.kind, end.value, base) === side)
      .map((end) => valueText(end.value))
      .join(' · ')

  return (
    <div className="tornado-chart__values" aria-hidden="true">
      <span>{textOn('left')}</span>
      <span>{textOn('right')}</span>
    </div>
  )
}

/** Uma ponta da barra: o desenho e o valor, ou "n/d" se o motor recusou o caso. */
function Side({ kind, value, base, largest }) {
  if (value === null) {
    return (
      <span
        className={`tornado-chart__na tornado-chart__na--${kind}`}
      >
        n/d
      </span>
    )
  }

  const delta = value - base
  const width = largest === 0 ? 0 : (Math.abs(delta) / largest) * MAX_BAR_SHARE
  const toRight = delta >= 0
  const style = toRight
    ? { left: '50%', width: `${width / 2}%` }
    : { right: '50%', width: `${width / 2}%` }
  // barra mais longa por baixo, para a curta não ficar escondida
  const layer = { zIndex: 10 - Math.round(width / 10) }

  return (
    <>
      <span
        className={`tornado-chart__bar tornado-chart__bar--${kind}`}
        style={{ ...style, ...layer }}
      />
      <span
        className={`tornado-chart__value tornado-chart__value--${toRight ? 'right' : 'left'}`}
        style={
          toRight
            ? { left: `calc(50% + ${width / 2}% + 6px)` }
            : { right: `calc(50% + ${width / 2}% + 6px)` }
        }
      >
        {formatCurrency(value)}
      </span>
    </>
  )
}

export default TornadoChart