import { describe, expect, it } from 'vitest'
import {
  MAX_NAME_LENGTH,
  formatSavedAt,
  hasUnsavedChanges,
  parseStoredAnalysis,
  snapshotOf,
  toSummary,
  upsertSummary,
  validateName,
} from './cloud'

const workspace = { version: 1, company: { shares: 120 }, scenarios: {}, activeId: 'base' }

describe('hasUnsavedChanges', () => {
  it('com análise aberta, é falso enquanto a tela é igual ao salvo', () => {
    const current = { id: '1', snapshot: snapshotOf(workspace) }

    expect(hasUnsavedChanges({ ...workspace }, current, false)).toBe(false)
  })

  it('com análise aberta, é verdadeiro depois de qualquer mudança', () => {
    const current = { id: '1', snapshot: snapshotOf(workspace) }
    const changed = { ...workspace, company: { shares: 130 } }

    expect(hasUnsavedChanges(changed, current, false)).toBe(true)
  })

  it('com análise aberta, voltar ao valor salvo deixa de contar como mudança', () => {
    const current = { id: '1', snapshot: snapshotOf(workspace) }
    const changedAndBack = { ...workspace, company: { shares: 130 } }
    changedAndBack.company = { shares: 120 }

    expect(hasUnsavedChanges(changedAndBack, current, false)).toBe(false)
  })

  it('sem análise aberta, só conta se a tela saiu do padrão', () => {
    expect(hasUnsavedChanges(workspace, null, true)).toBe(false)
    expect(hasUnsavedChanges(workspace, null, false)).toBe(true)
  })
})

describe('validateName', () => {
  it('tira os espaços das pontas', () => {
    expect(validateName('  Varejista 2026 ')).toEqual({ name: 'Varejista 2026' })
  })

  it.each([[''], ['   '], [null], [undefined]])('recusa nome vazio (%j)', (name) => {
    expect(validateName(name)).toEqual({ error: 'Informe um nome de 1 a 100 caracteres.' })
  })

  it('aceita 100 caracteres e recusa 101', () => {
    expect(validateName('a'.repeat(MAX_NAME_LENGTH))).toHaveProperty('name')
    expect(validateName('a'.repeat(MAX_NAME_LENGTH + 1))).toHaveProperty('error')
  })
})

describe('toSummary e upsertSummary', () => {
  const full = { id: '1', name: 'A', data: { version: 1 }, createdAt: 'c', updatedAt: 'u' }

  it('o resumo não leva os dados', () => {
    expect(toSummary(full)).toEqual({ id: '1', name: 'A', createdAt: 'c', updatedAt: 'u' })
  })

  it('coloca a nova no topo', () => {
    const items = [{ id: '2' }, { id: '3' }]

    expect(upsertSummary(items, { id: '1' }).map((i) => i.id)).toEqual(['1', '2', '3'])
  })

  it('troca a antiga pela atualizada e a leva ao topo, sem duplicar', () => {
    const items = [{ id: '2' }, { id: '1', name: 'velha' }]

    const result = upsertSummary(items, { id: '1', name: 'nova' })

    expect(result).toEqual([{ id: '1', name: 'nova' }, { id: '2' }])
  })

  it('funciona com a lista ainda não carregada', () => {
    expect(upsertSummary(null, { id: '1' })).toEqual([{ id: '1' }])
  })
})

describe('formatSavedAt', () => {
  it('formata dia/mês/ano, hora:minuto', () => {
    expect(formatSavedAt('2026-12-27T21:40:00.000Z', 'UTC')).toBe('27/12/2026, 21:40')
  })

  it('respeita o fuso informado', () => {
    expect(formatSavedAt('2026-12-27T21:40:00.000Z', 'America/Sao_Paulo')).toBe('27/12/2026, 18:40')
  })

  it('mostra meia-noite como 00:00 e não 24:00', () => {
    expect(formatSavedAt('2026-12-28T00:05:00.000Z', 'UTC')).toBe('28/12/2026, 00:05')
  })
})

describe('parseStoredAnalysis', () => {
  const stored = { userId: 'u1', id: 'w1', name: 'Varejista', snapshot: '{"version":1}' }

  it('monta o usuário e a análise aberta', () => {
    expect(parseStoredAnalysis(stored)).toEqual({
      userId: 'u1',
      current: { id: 'w1', name: 'Varejista', snapshot: '{"version":1}' },
    })
  })

  it('descarta campos a mais', () => {
    expect(parseStoredAnalysis({ ...stored, extra: 'x' }).current).not.toHaveProperty('extra')
  })

  it.each([[null], [undefined], ['texto'], [42], [[]]])('recusa %j', (raw) => {
    expect(parseStoredAnalysis(raw)).toBeNull()
  })

  it.each(['userId', 'id', 'name', 'snapshot'])('recusa quando falta ou está vazio: %s', (field) => {
    expect(parseStoredAnalysis({ ...stored, [field]: '' })).toBeNull()
    expect(parseStoredAnalysis({ ...stored, [field]: 5 })).toBeNull()
    const rest = { ...stored }
    delete rest[field]
    expect(parseStoredAnalysis(rest)).toBeNull()
  })
})