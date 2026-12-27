import { useState } from 'react'
import { formatNumber, parseDecimal } from '@/utils/format'
import './NumberField.css'

/**
 * Campo de texto numérico. Enquanto o usuário digita, mostra o texto como
 * está (assim "10," não vira "10" no meio da digitação); só repassa o valor
 * quando o texto é um número válido. Ao sair do campo, volta ao formato padrão.
 */
function NumberField({ id, label, value, suffix, digits = 1, onChange }) {
  const [draft, setDraft] = useState(null)
  const shown = draft ?? formatNumber(value, digits)

  function handleChange(event) {
    const text = event.target.value
    setDraft(text)

    const parsed = parseDecimal(text)
    if (parsed !== null) onChange(parsed)
  }

  return (
    <div className="number-field">
      <label className="number-field__label" htmlFor={id}>
        {label}
      </label>
      <div className="number-field__control">
        <input
          id={id}
          className="number-field__input"
          type="text"
          inputMode="decimal"
          value={shown}
          onChange={handleChange}
          onBlur={() => setDraft(null)}
        />
        {suffix && <span className="number-field__suffix">{suffix}</span>}
      </div>
    </div>
  )
}

export default NumberField