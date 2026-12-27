import { useNumberInput } from '@/hooks/useNumberInput'
import { fractionToPoints, pointsToFraction } from '@/utils/format'
import './Slider.css'

/**
 * Percentual com controle deslizante e campo digitável. Recebe e devolve
 * frações (0.25 = 25%); os limites ficam em pontos percentuais (25 = 25%).
 *
 * `min`, `max` e `step` definem só o alcance do slider (ajuste rápido).
 * `inputMin` e `inputMax` definem o que se pode digitar no campo, em geral
 * uma faixa bem maior, para servir a empresas de perfis diferentes.
 */
function Slider({
  id,
  label,
  value,
  min,
  max,
  step,
  inputMin = min,
  inputMax = max,
  onChange,
}) {
  const points = fractionToPoints(value)
  const errorId = `${id}-error`

  function validate(typed) {
    return typed < inputMin || typed > inputMax
      ? `Use de ${inputMin} a ${inputMax}.`
      : null
  }

  const { inputProps, message } = useNumberInput({
    value: points,
    digits: 1,
    validate,
    onChange: (typed) => onChange(pointsToFraction(typed)),
  })

  return (
    <div className="slider">
      <div className="slider__header">
        <label className="slider__label" htmlFor={id}>
          {label}
        </label>
        <div
          className={
            message ? 'slider__box slider__box--invalid' : 'slider__box'
          }
        >
          <input
            id={`${id}-value`}
            className="slider__value"
            type="text"
            inputMode="decimal"
            aria-label={`${label}, valor exato`}
            aria-describedby={message ? errorId : undefined}
            {...inputProps}
          />
          <span className="slider__suffix">%</span>
        </div>
      </div>
      <input
        id={id}
        className="slider__input"
        type="range"
        min={min}
        max={max}
        step={step}
        value={points}
        onChange={(event) => onChange(pointsToFraction(Number(event.target.value)))}
      />
      {message && (
        <p id={errorId} className="slider__error" role="alert">
          {message}
        </p>
      )}
    </div>
  )
}

export default Slider