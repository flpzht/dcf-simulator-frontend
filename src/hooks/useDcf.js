import { useMemo, useState } from 'react'
import { tryCalculateDcf } from '@/domain/dcf'
import { buildSensitivityGrid } from '@/domain/sensitivity'
import { buildTornado } from '@/domain/tornado'

/**
 * Guarda as premissas e os dados da empresa e recalcula o DCF a cada mudança.
 *
 * @param {object} initialCompany Receita-base, dívida líquida e ações.
 * @param {object} initialAssumptions Premissas iniciais, no formato do motor.
 */
export function useDcf(initialCompany, initialAssumptions) {
  const [company, setCompany] = useState(initialCompany)
  const [assumptions, setAssumptions] = useState(initialAssumptions)

  const { result, error } = useMemo(
    () => tryCalculateDcf(company, assumptions),
    [company, assumptions],
  )

  // Só existe quando as premissas são válidas; o resto da validação já passou.
  const sensitivity = useMemo(
    () => (result ? buildSensitivityGrid(company, assumptions) : null),
    [result, company, assumptions],
  )

  const tornado = useMemo(
    () => (result ? buildTornado(company, assumptions) : null),
    [result, company, assumptions],
  )

  function setAssumption(field, value) {
    setAssumptions((current) => ({ ...current, [field]: value }))
  }

  function setGrowthRate(index, value) {
    setAssumptions((current) => ({
      ...current,
      growthRates: current.growthRates.map((rate, i) =>
        i === index ? value : rate,
      ),
    }))
  }

  function setCompanyField(field, value) {
    setCompany((current) => ({ ...current, [field]: value }))
  }

  function reset() {
    setCompany(initialCompany)
    setAssumptions(initialAssumptions)
  }

  return {
    company,
    assumptions,
    result,
    error,
    sensitivity,
    tornado,
    setAssumption,
    setGrowthRate,
    setCompanyField,
    reset,
  }
}