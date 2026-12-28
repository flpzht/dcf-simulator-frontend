import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import {
  OPEN_ANALYSIS_STORAGE_KEY,
  hasUnsavedChanges,
  parseStoredAnalysis,
  snapshotOf,
  toSummary,
  upsertSummary,
} from '@/utils/cloud'
import { clearStored, readStored, writeStored } from '@/utils/storage'

const EMPTY = { userId: null, items: null, current: null }
// Ao abrir o app, recupera qual análise estava aberta (vale só para o mesmo usuário).
function initialStore() {
  const stored = parseStoredAnalysis(readStored(OPEN_ANALYSIS_STORAGE_KEY))
  return stored ? { userId: stored.userId, items: null, current: stored.current } : EMPTY
}

const UNKNOWN_FORMAT = 'Esta análise tem um formato que o simulador não reconhece.'

/**
 * Análises salvas na nuvem do usuário logado: a lista, qual está aberta e as
 * operações de salvar, abrir e apagar. As funções lançam `ApiError` se a API
 * recusar, para a janela mostrar a mensagem.
 *
 * O estado é guardado junto com o id do usuário: se quem está logado muda, o
 * que era do outro deixa de valer sem precisar de limpeza explícita.
 *
 * @param {object} options
 * @param {ReturnType<import('@/api/workspaces').createWorkspacesApi> | null} options.api
 * @param {object} options.workspace A área de trabalho na tela.
 * @param {(data: unknown) => object | null} options.loadWorkspace Põe os dados
 *   na tela e devolve a área de trabalho montada, ou `null` se o formato não servir.
 * @param {boolean} options.isPristine A tela ainda está no padrão.
 */
export function useCloudWorkspaces({ api, workspace, loadWorkspace, isPristine }) {
  const { token, user } = useAuth()
  const userId = user?.id ?? null
  const [store, setStore] = useState(initialStore)

  // Guarda a análise aberta no navegador. Um store sem dono (ninguém logado ainda)
  // não mexe no que já está guardado.
  useEffect(() => {
    if (store.current) {
      writeStored(OPEN_ANALYSIS_STORAGE_KEY, { userId: store.userId, ...store.current })
    } else if (store.userId !== null) {
      clearStored(OPEN_ANALYSIS_STORAGE_KEY)
    }
  }, [store])

  const mine = store.userId === userId ? store : EMPTY
  const { items, current } = mine

  const patch = useCallback(
    (changes) =>
      setStore((previous) => ({
        ...(previous.userId === userId ? previous : { ...EMPTY, userId }),
        ...changes,
      })),
    [userId],
  )

  const refresh = useCallback(async () => {
    patch({ items: await api.list(token) })
  }, [api, token, patch])

  const open = useCallback(
    async (id) => {
      const saved = await api.get(token, id)
      const loaded = loadWorkspace(saved.data)
      if (!loaded) throw new Error(UNKNOWN_FORMAT)
      patch({ current: { id: saved.id, name: saved.name, snapshot: snapshotOf(loaded) } })
    },
    [api, token, loadWorkspace, patch],
  )

  const saveWith = useCallback(
    async (persist) => {
      const saved = await persist()
      setStore((previous) => {
        const base = previous.userId === userId ? previous : { ...EMPTY, userId }
        return {
          ...base,
          items: upsertSummary(base.items, toSummary(saved)),
          current: { id: saved.id, name: saved.name, snapshot: snapshotOf(workspace) },
        }
      })
    },
    [userId, workspace],
  )

  /** Atualiza a análise aberta; se não houver nenhuma aberta, cria uma. */
  const save = useCallback(
    (name) =>
      saveWith(() =>
        current
          ? api.update(token, current.id, { name, data: workspace })
          : api.create(token, { name, data: workspace }),
      ),
    [saveWith, api, token, current, workspace],
  )

  /** Cria sempre uma análise nova, mesmo com outra aberta. */
  const saveAsNew = useCallback(
    (name) => saveWith(() => api.create(token, { name, data: workspace })),
    [saveWith, api, token, workspace],
  )

  const remove = useCallback(
    async (id) => {
      await api.remove(token, id)
      setStore((previous) => {
        const base = previous.userId === userId ? previous : { ...EMPTY, userId }
        return {
          ...base,
          items: (base.items ?? []).filter((item) => item.id !== id),
          current: base.current?.id === id ? null : base.current,
        }
      })
    },
    [api, token, userId],
  )

  return {
    items,
    current,
    hasUnsaved: hasUnsavedChanges(workspace, current, isPristine),
    refresh,
    open,
    save,
    saveAsNew,
    remove,
  }
}