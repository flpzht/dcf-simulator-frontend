import { formatPercent, fractionToPoints, pointsToFraction } from '@/utils/format'
import './Slider.css'

/**
 * Controle deslizante de percentual. Recebe e devolve frações (0.25 = 25%);
 * `min`, `max` e `step` ficam em pontos percentuais (25 = 25%).
 */
function Slider({ id, label, value, min, max, step, onChange }) {
  return (
    <div className="slider">
      <div className="slider__header">
        <label className="slider__label" htmlFor={id}>
          {label}
        </label>
        <output className="slider__value" htmlFor={id}>
          {formatPercent(value)}
        </output>
      </div>
      <input
        id={id}
        className="slider__input"
        type="range"
        min={min}
        max={max}
        step={step}
        value={fractionToPoints(value)}
        onChange={(event) => onChange(pointsToFraction(Number(event.target.value)))}
      />
    </div>
  )
}

export default Slider