/** Limite de análises salvas por usuário (o mesmo da API). */
export const MAX_CLOUD_WORKSPACES = 50
export const MAX_NAME_LENGTH = 100

/**
 * Texto que representa a área de trabalho, para saber se algo mudou desde o
 * último salvamento. A ordem das chaves é a mesma de uma versão para outra,
 * porque as mudanças são feitas por cópia.
 */
export function snapshotOf(workspace) {
  return JSON.stringify(workspace)
}

/**
 * Há mudanças que se perderiam ao abrir outra análise? Com uma análise aberta,
 * compara com o que foi salvo; sem ela, vale se a tela saiu do padrão.
 *
 * @param {object} workspace A área de trabalho na tela.
 * @param {{ snapshot: string } | null} current A análise aberta, se houver.
 * @param {boolean} isPristine A tela ainda está no padrão, sem mexida do usuário.
 */
export function hasUnsavedChanges(workspace, current, isPristine) {
  return current ? snapshotOf(workspace) !== current.snapshot : !isPristine
}

/** @returns {{ name: string } | { error: string }} O nome sem espaços nas pontas, ou o erro. */
export function validateName(name) {
  const trimmed = String(name ?? '').trim()
  if (trimmed === '' || trimmed.length > MAX_NAME_LENGTH) {
    return { error: `Informe um nome de 1 a ${MAX_NAME_LENGTH} caracteres.` }
  }
  return { name: trimmed }
}

/** Resumo de uma análise (sem os dados), como a lista da API devolve. */
export function toSummary(workspace) {
  const { id, name, createdAt, updatedAt } = workspace
  return { id, name, createdAt, updatedAt }
}

/** Coloca o resumo no topo da lista (a mais recente primeiro), trocando o antigo se houver. */
export function upsertSummary(items, summary) {
  return [summary, ...(items ?? []).filter((item) => item.id !== summary.id)]
}

/**
 * Data e hora no formato "27/12/2026, 21:40", no fuso do navegador.
 *
 * @param {string} iso Data em formato ISO, como a API envia.
 * @param {string} [timeZone] Fuso (só os testes precisam informar).
 */
export function formatSavedAt(iso, timeZone) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
      timeZone,
    })
      .formatToParts(new Date(iso))
      .map((part) => [part.type, part.value]),
  )
  return `${parts.day}/${parts.month}/${parts.year}, ${parts.hour}:${parts.minute}`
}

/** Chave do localStorage com a análise aberta, para sobreviver a um recarregamento. */
export const OPEN_ANALYSIS_STORAGE_KEY = 'dcf-simulator:open-analysis'

/**
 * Confere o que foi lido do armazenamento do navegador, que pode estar velho
 * ou adulterado.
 *
 * @param {unknown} raw
 * @returns {{ userId: string, current: { id: string, name: string, snapshot: string } } | null}
 */
export function parseStoredAnalysis(raw) {
  const isText = (value) => typeof value === 'string' && value !== ''
  if (typeof raw !== 'object' || raw === null) return null
  if (![raw.userId, raw.id, raw.name, raw.snapshot].every(isText)) return null

  return { userId: raw.userId, current: { id: raw.id, name: raw.name, snapshot: raw.snapshot } }
}