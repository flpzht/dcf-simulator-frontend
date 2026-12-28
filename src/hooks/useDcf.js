import { useCallback, useEffect, useMemo, useState } from 'react'
import { tryCalculateDcf } from '@/domain/dcf'
import { compareScenarios } from '@/domain/scenarios'
import { buildSensitivityGrid } from '@/domain/sensitivity'
import { buildTornado } from '@/domain/tornado'
import {
  parseWorkspace,
  selectScenario,
  setAssumption as setWorkspaceAssumption,
  setCompanyField as setWorkspaceCompanyField,
  setGrowthRate as setWorkspaceGrowthRate,
} from '@/domain/workspace'
import { clearStored, readStored, writeStored } from '@/utils/storage'

/** Onde a área de trabalho fica salva no navegador. */
export const WORKSPACE_STORAGE_KEY = 'dcf-simulator:workspace'

/**
 * Guarda a empresa e os cenários, mostra o cenário ativo e recalcula o DCF a
 * cada mudança. O que o usuário altera fica salvo no navegador e volta ao
 * recarregar a página.
 *
 * @param {object} initialWorkspace Área de trabalho padrão (ver `createWorkspace`).
 *   Define o formato esperado e é o que vale quando não há nada salvo, ou o
 *   que foi salvo está inválido ou é de outro formato.
 * @param {string} [storageKey] Chave do armazenamento do navegador.
 */
export function useDcf(initialWorkspace, storageKey = WORKSPACE_STORAGE_KEY) {
  const [workspace, setWorkspace] = useState(
    () =>
      parseWorkspace(readStored(storageKey), initialWorkspace) ?? initialWorkspace,
  )

  // Só salva o que o usuário mudou. Enquanto estiver no padrão, não guarda nada,
  // para que uma atualização dos dados padrão chegue a quem nunca mexeu.
  useEffect(() => {
    if (workspace === initialWorkspace) clearStored(storageKey)
    else writeStored(storageKey, workspace)
  }, [workspace, initialWorkspace, storageKey])

  const { company, scenarios, activeId } = workspace
  const assumptions = scenarios[activeId]

  const { result, error } = useMemo(
    () => tryCalculateDcf(company, assumptions),
    [company, assumptions],
  )

  // Só existem quando as premissas são válidas; o resto da validação já passou.
  const sensitivity = useMemo(
    () => (result ? buildSensitivityGrid(company, assumptions) : null),
    [result, company, assumptions],
  )

  const tornado = useMemo(
    () => (result ? buildTornado(company, assumptions) : null),
    [result, company, assumptions],
  )

  // Todos os cenários lado a lado; um cenário inválido vem como erro, sem
  // impedir os outros.
  const comparison = useMemo(
    () => compareScenarios(company, scenarios),
    [company, scenarios],
  )

  function setActiveScenario(id) {
    setWorkspace((current) => selectScenario(current, id))
  }

  function setAssumption(field, value) {
    setWorkspace((current) => setWorkspaceAssumption(current, field, value))
  }

  function setGrowthRate(index, value) {
    setWorkspace((current) => setWorkspaceGrowthRate(current, index, value))
  }

  function setCompanyField(field, value) {
    setWorkspace((current) => setWorkspaceCompanyField(current, field, value))
  }

  /**
   * Troca a área de trabalho inteira por dados vindos de fora (por exemplo, uma
   * análise salva na nuvem).
   *
   * @returns {object|null} A área de trabalho montada, ou `null` se o formato
   *   dos dados não servir (nesse caso nada muda).
   */
  const loadWorkspace = useCallback(
    (data) => {
      const parsed = parseWorkspace(data, initialWorkspace)
      if (parsed) setWorkspace(parsed)
      return parsed
    },
    [initialWorkspace],
  )

  /** Volta empresa e cenários ao padrão e apaga o que estava salvo. */
  function resetWorkspace() {
    setWorkspace(initialWorkspace)
  }

  return {
    workspace,
    isPristine: workspace === initialWorkspace,
    company,
    scenarios,
    activeId,
    assumptions,
    result,
    error,
    sensitivity,
    tornado,
    comparison,
    setActiveScenario,
    setAssumption,
    setGrowthRate,
    setCompanyField,
    resetWorkspace,
    loadWorkspace,
  }
}