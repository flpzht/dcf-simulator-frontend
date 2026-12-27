import { compareToPeers, impliedMultiple } from '@/domain/comparison'
import { formatNumber } from '@/utils/format'
import './ComparisonChart.css'

const POSITION_TEXT = {
  below: 'abaixo da faixa observada',
  within: 'dentro da faixa observada',
  above: 'acima da faixa observada',
}

function multipleText(value) {
  return `${formatNumber(value, 1)}x`
}

/** Barras do múltiplo EV/EBITDA: o do DCF contra o das empresas comparáveis. */
function ComparisonChart({ result, peers }) {
  const multiple = impliedMultiple(
    result.enterpriseValue,
    result.projection[0].ebitda,
  )

  return (
    <section className="comparison-chart">
      <header className="comparison-chart__header">
        <h2 className="comparison-chart__title">
          Comparação com empresas de nicho parecido
        </h2>
        <p className="comparison-chart__subtitle">
          {peers.metric}, para conferir se o valor faz sentido
        </p>
      </header>

      {multiple === null ? (
        <p className="comparison-chart__summary">
          O EBITDA do ano 1 ou o EV não é positivo, então o múltiplo EV/EBITDA não se aplica.
        </p>
      ) : (
        <Bars multiple={multiple} peers={peers} />
      )}
    </section>
  )
}

function Bars({ multiple, peers }) {
  const peerMultiples = peers.companies.map((company) => company.evEbitda)
  const { median, min, max, position } = compareToPeers(multiple, peerMultiples)
  const scale = Math.max(multiple, max) * 1.1

  const bars = [
    { name: 'Empresa Exemplo (DCF)', value: multiple, own: true },
    ...peers.companies.map((company) => ({
      name: company.name,
      value: company.evEbitda,
      own: false,
    })),
  ]

  return (
    <>
      <ul className="comparison-chart__list">
        {bars.map((bar) => (
          <li key={bar.name} className="comparison-chart__item">
            <span
              className={
                bar.own
                  ? 'comparison-chart__name comparison-chart__name--own'
                  : 'comparison-chart__name'
              }
            >
              {bar.name}
            </span>
            <div className="comparison-chart__track" aria-hidden="true">
              <div
                className={
                  bar.own
                    ? 'comparison-chart__bar comparison-chart__bar--own'
                    : 'comparison-chart__bar'
                }
                style={{ width: `${(bar.value / scale) * 100}%` }}
              />
            </div>
            <span className="comparison-chart__value">
              {multipleText(bar.value)}
            </span>
          </li>
        ))}
      </ul>

      <p className="comparison-chart__summary">
        Mediana dos comparáveis: {multipleText(median)}. O DCF implica{' '}
        {multipleText(multiple)}, {POSITION_TEXT[position]} (
        {multipleText(min)} a {multipleText(max)}).
        {peers.illustrative && ' Valores ilustrativos.'}
      </p>
    </>
  )
}

export default ComparisonChart