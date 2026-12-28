import { useEffect, useId, useRef, useState } from 'react'
import { ApiError } from '@/api/client'
import ServerWakingNotice from '@/components/ServerWakingNotice/ServerWakingNotice'
import './AuthDialog.css'

const MODES = [
  { id: 'login', label: 'Entrar' },
  { id: 'register', label: 'Criar conta' },
]

/**
 * Janela de entrada e cadastro, montada só enquanto está aberta (assim os
 * campos e erros recomeçam limpos a cada abertura). Usa o `<dialog>` nativo,
 * que já cuida de foco preso, Esc e leitores de tela.
 *
 * @param {(mode: 'login' | 'register', credentials: { email: string, password: string }) => Promise<void>} onSubmit
 *   Deve lançar `ApiError` se a API recusar.
 * @param {() => void} onClose
 */
function AuthDialog({ onSubmit, onClose }) {
  const dialogRef = useRef(null)
  const emailRef = useRef(null)
  const id = useId()
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
    // O foco vai para o primeiro campo, em vez do botão de fechar.
    emailRef.current?.focus()
  }, [])

  const isRegister = mode === 'register'
  const errorId = `${id}-error`
  const hintId = `${id}-hint`

  function changeMode(nextMode) {
    setMode(nextMode)
    setError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (submitting) return

    setSubmitting(true)
    setError('')
    try {
      await onSubmit(mode, { email, password })
      onClose()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Algo deu errado. Tente novamente.')
      setSubmitting(false)
    }
  }

  // Clicar fora da caixa (no fundo escurecido) fecha a janela.
  function handleDialogClick(event) {
    if (event.target === event.currentTarget) onClose()
  }

  return (
    <dialog
      ref={dialogRef}
      className="auth-dialog"
      aria-labelledby={`${id}-title`}
      onClose={onClose}
      onClick={handleDialogClick}
    >
      <div className="auth-dialog__box">
        <div className="auth-dialog__head">
          <h2 id={`${id}-title`} className="auth-dialog__title">
            Sua conta
          </h2>
          <button
            type="button"
            className="auth-dialog__close"
            aria-label="Fechar"
            onClick={onClose}
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>

        <fieldset className="auth-dialog__modes">
          <legend className="auth-dialog__legend">Escolha entre entrar e criar conta</legend>
          {MODES.map((option) => (
            <label key={option.id} className="auth-dialog__mode">
              <input
                className="auth-dialog__mode-input"
                type="radio"
                name={`${id}-mode`}
                value={option.id}
                checked={mode === option.id}
                onChange={() => changeMode(option.id)}
              />
              <span className="auth-dialog__mode-label">{option.label}</span>
            </label>
          ))}
        </fieldset>

        <form className="auth-dialog__form" onSubmit={handleSubmit}>
          <div className="auth-dialog__field">
            <label className="auth-dialog__label" htmlFor={`${id}-email`}>
              E-mail
            </label>
            <input
              id={`${id}-email`}
              ref={emailRef}
              className="auth-dialog__input"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>

          <div className="auth-dialog__field">
            <label className="auth-dialog__label" htmlFor={`${id}-password`}>
              Senha
            </label>
            <input
              id={`${id}-password`}
              className="auth-dialog__input"
              type="password"
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              required
              minLength={isRegister ? 8 : undefined}
              aria-describedby={[isRegister ? hintId : null, error ? errorId : null]
                .filter(Boolean)
                .join(' ') || undefined}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            {isRegister && (
              <p id={hintId} className="auth-dialog__hint">
                Mínimo de 8 caracteres.
              </p>
            )}
          </div>

          {error && (
            <p id={errorId} className="auth-dialog__error" role="alert">
              {error}
            </p>
          )}

          <ServerWakingNotice />

          <button type="submit" className="auth-dialog__submit" disabled={submitting}>
            {submitting ? 'Aguarde…' : isRegister ? 'Criar conta' : 'Entrar'}
          </button>
        </form>

        <p className="auth-dialog__note">
          Sem conta, o simulador continua funcionando e salva neste navegador.
        </p>
      </div>
    </dialog>
  )
}

export default AuthDialog