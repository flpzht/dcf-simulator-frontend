import { SCENARIO_IDS, buildInitialScenarios } from '@/domain/scenarios'

/** Versão do formato salvo. Mudou o formato, sobe o número e o salvo antigo é descartado. */
export const WORKSPACE_VERSION = 1

/**
 * Área de trabalho: tudo o que o usuário mexe e que vale salvar. Os cenários
 * partem do base com os deslocamentos de cada um (ver `buildInitialScenarios`).
 *
 * @param {object} company Dados da empresa (receita-base, dívida líquida, ações).
 * @param {object} baseAssumptions Premissas do cenário base.
 * @param {object} [adjustments] Deslocamentos por cenário.
 * @returns {{ version: number, company: object, scenarios: object, activeId: string }}
 */
export function createWorkspace(company, baseAssumptions, adjustments) {
  return {
    version: WORKSPACE_VERSION,
    company: { ...company },
    scenarios: buildInitialScenarios(baseAssumptions, adjustments),
    activeId: 'base',
  }
}

const isFiniteNumber = (value) => typeof value === 'number' && Number.isFinite(value)

const isPlainObject = (value) =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

/** Mesmas chaves do modelo, nem a mais nem a menos. */
const hasSameKeys = (value, template) => {
  if (!isPlainObject(value)) return false
  const keys = Object.keys(template)
  return Object.keys(value).length === keys.length && keys.every((key) => key in value)
}

/** Cada campo tem o formato do modelo: número, ou lista de números do mesmo tamanho. */
const matchesTemplate = (value, template) =>
  hasSameKeys(value, template) &&
  Object.keys(template).every((key) =>
    Array.isArray(template[key])
      ? Array.isArray(value[key]) &&
        value[key].length === template[key].length &&
        value[key].every(isFiniteNumber)
      : isFiniteNumber(value[key]),
  )

/**
 * Confere dados vindos de fora (por exemplo, do armazenamento do navegador),
 * que podem estar velhos, incompletos ou adulterados.
 *
 * Só verifica o formato: números finitos nos campos certos, na versão certa.
 * Se os valores fazem sentido financeiro (WACC maior que g etc.) é com o motor.
 * Devolve uma cópia nova montada só com os campos do modelo, então nada a mais
 * que esteja nos dados chega à aplicação.
 *
 * @param {unknown} data O que foi lido.
 * @param {{ company: object, scenarios: object }} template Uma área de trabalho
 *   válida (ver `createWorkspace`), que define os campos esperados.
 * @returns {object|null} A área de trabalho, ou `null` se o formato não bater.
 */
export function parseWorkspace(data, template) {
  if (!isPlainObject(data) || data.version !== WORKSPACE_VERSION) return null
  if (!SCENARIO_IDS.includes(data.activeId)) return null
  if (!matchesTemplate(data.company, template.company)) return null

  if (!hasSameKeys(data.scenarios, template.scenarios)) return null
  const scenarioIds = Object.keys(template.scenarios)
  if (
    !scenarioIds.every((id) =>
      matchesTemplate(data.scenarios[id], template.scenarios[id]),
    )
  ) {
    return null
  }

  return {
    version: WORKSPACE_VERSION,
    company: pick(data.company, template.company),
    scenarios: Object.fromEntries(
      scenarioIds.map((id) => [id, pick(data.scenarios[id], template.scenarios[id])]),
    ),
    activeId: data.activeId,
  }
}

/** Cópia só com as chaves do modelo; listas são copiadas, não compartilhadas. */
function pick(value, template) {
  return Object.fromEntries(
    Object.keys(template).map((key) => [
      key,
      Array.isArray(value[key]) ? [...value[key]] : value[key],
    ]),
  )
}

/**
 * Troca o cenário ativo.
 *
 * @throws {RangeError} Se o cenário não existir.
 */
export function selectScenario(workspace, id) {
  if (!SCENARIO_IDS.includes(id)) {
    throw new RangeError(`Cenário desconhecido: "${id}".`)
  }
  return { ...workspace, activeId: id }
}

/**
 * Muda uma premissa de valor único (margem, WACC etc.) no cenário ativo.
 * Os outros cenários não mudam.
 *
 * @throws {RangeError} Se a premissa não existir ou for a lista de crescimento
 *   (para ela, use `setGrowthRate`).
 */
export function setAssumption(workspace, field, value) {
  const active = workspace.scenarios[workspace.activeId]

  if (!(field in active) || Array.isArray(active[field])) {
    throw new RangeError(`Premissa desconhecida: "${field}".`)
  }
  return replaceActive(workspace, { ...active, [field]: value })
}

/**
 * Muda o crescimento da receita de um ano (índice 0 a 4) no cenário ativo.
 *
 * @throws {RangeError} Se o ano não existir.
 */
export function setGrowthRate(workspace, index, value) {
  const active = workspace.scenarios[workspace.activeId]

  if (!Number.isInteger(index) || index < 0 || index >= active.growthRates.length) {
    throw new RangeError(`Ano de crescimento inexistente: ${index}.`)
  }
  return replaceActive(workspace, {
    ...active,
    growthRates: active.growthRates.map((rate, i) => (i === index ? value : rate)),
  })
}

/**
 * Muda um dado da empresa (receita-base, dívida líquida, ações). Vale para todos
 * os cenários.
 *
 * @throws {RangeError} Se o campo não existir.
 */
export function setCompanyField(workspace, field, value) {
  if (!(field in workspace.company)) {
    throw new RangeError(`Dado da empresa desconhecido: "${field}".`)
  }
  return { ...workspace, company: { ...workspace.company, [field]: value } }
}

function replaceActive(workspace, assumptions) {
  return {
    ...workspace,
    scenarios: { ...workspace.scenarios, [workspace.activeId]: assumptions },
  }
}