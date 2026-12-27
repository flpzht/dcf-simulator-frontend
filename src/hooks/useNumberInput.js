import { useState } from 'react'
import { formatNumber, parseDecimal } from '@/utils/format'

export const INVALID_NUMBER_MESSAGE = 'Digite um número, por exemplo 10,5.'

/**
 * Avalia o texto digitado: devolve o número lido (ou null) e a mensagem de
 * erro, se houver. Texto vazio ou só com "-" é tratado como digitação em
 * andamento, sem aviso.
 *
 * @param {string} text
 * @param {(value: number) => string|null} [validate]
 * @returns {{ parsed: number|null, message: string|null }}
 */
export function evaluateNumberText(text, validate) {
  const parsed = parseDecimal(text)
  const trimmed = text.trim()
  const inProgress = trimmed === '' || trimmed === '-'

  if (parsed === null) {
    return { parsed, message: inProgress ? null : INVALID_NUMBER_MESSAGE }
  }

  return { parsed, message: validate ? validate(parsed) : null }
}

/**
 * Lógica de um campo numérico digitável. Enquanto o usuário digita, mostra o
 * texto como está (assim "10," não vira "10" no meio da digitação). Só repassa
 * o valor quando o texto é um número e passa em `validate`; senão devolve o
 * aviso e o cálculo segue com o último valor válido. Ao sair do campo, volta
 * ao último valor válido, no formato padrão.
 *
 * @param {object} options
 * @param {number} options.value Último valor válido, na unidade exibida.
 * @param {number} [options.digits] Casas decimais ao formatar.
 * @param {(value: number) => string|null} [options.validate] Mensagem de erro
 *   para um valor inaceitável, ou null.
 * @param {(value: number) => void} options.onChange
 * @returns {{ inputProps: object, message: string|null }}
 */
export function useNumberInput({ value, digits = 1, validate, onChange }) {
  const [draft, setDraft] = useState(null)
  const message = draft === null ? null : evaluateNumberText(draft, validate).message

  function handleChange(event) {
    const text = event.target.value
    setDraft(text)

    const { parsed, message: error } = evaluateNumberText(text, validate)
    if (parsed !== null && error === null) onChange(parsed)
  }

  return {
    inputProps: {
      value: draft ?? formatNumber(value, digits),
      onChange: handleChange,
      onBlur: () => setDraft(null),
      'aria-invalid': message ? 'true' : undefined,
    },
    message,
  }
}