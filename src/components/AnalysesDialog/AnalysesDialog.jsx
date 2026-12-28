import { useEffect, useId, useRef, useState } from 'react'
import { ApiError } from '@/api/client'
import ServerWakingNotice from '@/components/ServerWakingNotice/ServerWakingNotice'
import { MAX_CLOUD_WORKSPACES, MAX_NAME_LENGTH, formatSavedAt, validateName } from '@/utils/cloud'
import './AnalysesDialog.css'

const DEFAULT_NAME = 'Minha análise'
const GENERIC_ERROR = 'Algo deu errado. Tente novamente.'

/**
 * Janela "Minhas análises": salva a análise da tela na nuvem e lista, abre e
 * apaga as salvas. Montada só enquanto está aberta, então a lista é buscada de
 * novo a cada abertura.
 *
 * @param {ReturnType<import('@/hooks/useCloudWorkspaces').useCloudWorkspaces>} cloud
 * @param {() => void} onClose
 * @param {() => void} onUnauthorized Chamada quando a API diz que a sessão acabou.
 */
function AnalysesDialog({ cloud, onClose, onUnauthorized }) {
  const { items, current, hasUnsaved, refresh, open, save, saveAsNew, remove } = cloud
  const dialogRef = useRef(null)
  const nameRef = useRef(null)
  const id = useId()
  const [name, setName] = useState(current?.name ?? DEFAULT_NAME)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [loadError, setLoadError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  // Linha esperando confirmação: { id, action: 'open' | 'delete' }.
  const [pending, setPending] = useState(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
    nameRef.current?.focus()
  }, [])

  // Busca a lista ao abrir (e de novo se o usuário pedir para tentar outra vez).
  useEffect(() => {
    let cancelled = false
    refresh().then(
      () => {
        if (!cancelled) setLoadError('')
      },
      (err) => {
        if (cancelled) return
        if (err instanceof ApiError && err.status === 401) onUnauthorized()
        else setLoadError(err.message || GENERIC_ERROR)
      },
    )
    return () => {
      cancelled = true
    }
    // `onUnauthorized` muda a cada renderização do pai; só `reloadKey` e `refresh` refazem a busca.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refresh, reloadKey])

  /** Roda uma operação da API mostrando erro, aviso e tratando sessão expirada. */
  async function run(action, successNotice = '') {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await action()
      setNotice(successNotice)
      return true
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) onUnauthorized()
      else setError(err.message || GENERIC_ERROR)
      return false
    } finally {
      setBusy(false)
    }
  }

  async function handleSave(saveFn) {
    const checked = validateName(name)
    if (checked.error) {
      setError(checked.error)
      setNotice('')
      return
    }
    setName(checked.name)
    await run(() => saveFn(checked.name), 'Análise salva.')
  }

  async function openItem(itemId) {
    setPending(null)
    if (await run(() => open(itemId))) onClose()
  }

  async function deleteItem(itemId) {
    setPending(null)
    await run(() => remove(itemId), 'Análise apagada.')
  }

  const askOpen = (item) =>
    hasUnsaved ? setPending({ id: item.id, action: 'open' }) : openItem(item.id)

  const status = current
    ? hasUnsaved
      ? 'alterações não salvas'
      : 'salva'
    : hasUnsaved
      ? 'ainda não salva na nuvem, com alterações'
      : 'ainda não salva na nuvem'

  return (
    <dialog
      ref={dialogRef}
      className="analyses-dialog"
      aria-labelledby={`${id}-title`}
      onClose={onClose}
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      <div className="analyses-dialog__box">
        <div className="analyses-dialog__head">
          <h2 id={`${id}-title`} className="analyses-dialog__title">
            Minhas análises
          </h2>
          <button
            type="button"
            className="analyses-dialog__close"
            aria-label="Fechar"
            onClick={onClose}
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>

        <ServerWakingNotice />

        <form
          className="analyses-dialog__save"
          onSubmit={(event) => {
            event.preventDefault()
            if (!busy) handleSave(save)
          }}
        >
          <p className="analyses-dialog__status">
            Análise na tela:{' '}
            <strong>{current ? current.name : 'sem nome'}</strong> · {status}
          </p>
          <label className="analyses-dialog__label" htmlFor={`${id}-name`}>
            Nome
          </label>
          <input
            id={`${id}-name`}
            ref={nameRef}
            className="analyses-dialog__input"
            type="text"
            maxLength={MAX_NAME_LENGTH}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          <div className="analyses-dialog__actions">
            <button type="submit" className="analyses-dialog__primary" disabled={busy}>
              Salvar
            </button>
            {current && (
              <button
                type="button"
                className="analyses-dialog__secondary"
                disabled={busy}
                onClick={() => handleSave(saveAsNew)}
              >
                Salvar como nova
              </button>
            )}
          </div>
          <p className="analyses-dialog__feedback" aria-live="polite">
            {notice}
          </p>
          {error && (
            <p className="analyses-dialog__error" role="alert">
              {error}
            </p>
          )}
        </form>

        <div className="analyses-dialog__list-head">
          <h3 className="analyses-dialog__subtitle">Salvas na nuvem</h3>
          {items && (
            <span className="analyses-dialog__count">
              {items.length} de {MAX_CLOUD_WORKSPACES}
            </span>
          )}
        </div>

        {loadError ? (
          <div className="analyses-dialog__empty" role="alert">
            <p>{loadError}</p>
            <button
              type="button"
              className="analyses-dialog__secondary"
              onClick={() => setReloadKey((key) => key + 1)}
            >
              Tentar de novo
            </button>
          </div>
        ) : items === null ? (
          <p className="analyses-dialog__empty">Carregando…</p>
        ) : items.length === 0 ? (
          <p className="analyses-dialog__empty">Você ainda não salvou nenhuma análise.</p>
        ) : (
          <ul className="analyses-dialog__list">
            {items.map((item) => {
              const isOpen = current?.id === item.id
              const confirming = pending?.id === item.id ? pending.action : null
              return (
                <li
                  key={item.id}
                  className={
                    confirming === 'delete'
                      ? 'analyses-dialog__row analyses-dialog__row--danger'
                      : isOpen
                        ? 'analyses-dialog__row analyses-dialog__row--open'
                        : 'analyses-dialog__row'
                  }
                >
                  <div className="analyses-dialog__info">
                    <span className="analyses-dialog__name">{item.name}</span>
                    {confirming === 'delete' ? (
                      <span className="analyses-dialog__ask analyses-dialog__ask--danger">
                        Apagar esta análise?
                      </span>
                    ) : confirming === 'open' ? (
                      <span className="analyses-dialog__ask">
                        Há alterações não salvas na tela. Abrir mesmo assim?
                      </span>
                    ) : (
                      <span className="analyses-dialog__date">
                        Atualizada em {formatSavedAt(item.updatedAt)}
                        {isOpen ? ' · aberta' : ''}
                      </span>
                    )}
                  </div>
                  <div className="analyses-dialog__row-actions">
                    {confirming ? (
                      <>
                        <button
                          type="button"
                          className={
                            confirming === 'delete'
                              ? 'analyses-dialog__danger'
                              : 'analyses-dialog__primary'
                          }
                          disabled={busy}
                          onClick={() =>
                            confirming === 'delete' ? deleteItem(item.id) : openItem(item.id)
                          }
                        >
                          {confirming === 'delete' ? 'Sim, apagar' : 'Abrir mesmo assim'}
                        </button>
                        <button
                          type="button"
                          className="analyses-dialog__secondary"
                          onClick={() => setPending(null)}
                        >
                          Cancelar
                        </button>
                      </>
                    ) : (
                      <>
                        {(!isOpen || hasUnsaved) && (
                          <button
                            type="button"
                            className="analyses-dialog__secondary"
                            disabled={busy}
                            aria-label={`Abrir ${item.name}`}
                            onClick={() => askOpen(item)}
                          >
                            Abrir
                          </button>
                        )}
                        <button
                          type="button"
                          className="analyses-dialog__link-danger"
                          disabled={busy}
                          aria-label={`Apagar ${item.name}`}
                          onClick={() => setPending({ id: item.id, action: 'delete' })}
                        >
                          Apagar
                        </button>
                      </>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </dialog>
  )
}

export default AnalysesDialog