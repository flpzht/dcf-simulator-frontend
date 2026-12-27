import './ResultCard.css'

/** Cartão com um número de destaque. `highlighted` inverte as cores. */
function ResultCard({ title, value, caption, highlighted = false }) {
  const className = highlighted
    ? 'result-card result-card--highlighted'
    : 'result-card'

  return (
    <article className={className}>
      <h3 className="result-card__title">{title}</h3>
      <p className="result-card__value">{value}</p>
      <p className="result-card__caption">{caption}</p>
    </article>
  )
}

export default ResultCard