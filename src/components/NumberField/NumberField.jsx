import { useNumberInput } from '@/hooks/useNumberInput'
import './NumberField.css'

/**
 * Campo de texto numérico com aviso de erro (a lógica está em `useNumberInput`).
 *
 * @param {boolean} [compact] Versão mais baixa e estreita, para linhas com vários campos.
 * @param {(value: number) => string|null} [validate] Devolve a mensagem de
 *   erro para um valor inaceitável, ou null se está tudo certo.
 */
function NumberField({
  id,
  label,
  value,
  suffix,
  digits = 1,
  compact = false,
  validate,
  onChange,
}) {
  const { inputProps, message } = useNumberInput({ value, digits, validate, onChange })
  const errorId = `${id}-error`

  return (
    <div className={compact ? 'number-field number-field--compact' : 'number-field'}>
      <label className="number-field__label" htmlFor={id}>
        {label}
      </label>
      <div
        className={
          message
            ? 'number-field__control number-field__control--invalid'
            : 'number-field__control'
        }
      >
        <input
          id={id}
          className="number-field__input"
          type="text"
          inputMode="decimal"
          aria-describedby={message ? errorId : undefined}
          {...inputProps}
        />
        {suffix && <span className="number-field__suffix">{suffix}</span>}
      </div>
      {message && (
        <p id={errorId} className="number-field__error" role="alert">
          {message}
        </p>
      )}
    </div>
  )
}

export default NumberField