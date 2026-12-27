import { SCENARIO_LABELS } from '@/data/scenario-labels'
import { SCENARIO_IDS } from '@/domain/scenarios'
import { formatCurrency, formatMillions } from '@/utils/format'
import { buildPremiseRows, formatDelta } from '@/utils/scenarioTable'
import './ScenarioComparison.css'

const NOT_AVAILABLE = 'n/d'

/** Valor da linha de resultado de um cenário, ou "n/d" se ele não pôde ser calculado. */
function resultText(item, field, format) {
  return item[field] === null ? NOT_AVAILABLE : format(item[field])
}

function cellClass(id, activeId, modifier) {
  return [
    'scenario-comparison__cell',
    id === activeId && 'scenario-comparison__cell--active',
    modifier,
  ]
    .filter(Boolean)
    .join(' ')
}

/**
 * Os cenários lado a lado: premissas que mudam, Enterprise Value, Equity Value,
 * valor por ação e variação contra o Base. Um cenário que o motor recusa mostra
 * "n/d" e o motivo, sem esconder os outros.
 *
 * @param {object} props
 * @param {Object<string, object>} props.scenarios Premissas por id de cenário.
 * @param {{baseId: string, items: object[]}} props.comparison Saída de `compareScenarios`.
 * @param {string} props.activeId Cenário em edição, marcado na tabela.
 */
function ScenarioComparison({ scenarios, comparison, activeId }) {
  const { differing, equalLabels } = buildPremiseRows(scenarios)
  const itemById = Object.fromEntries(comparison.items.map((item) => [item.id, item]))
  const failed = comparison.items.filter((item) => item.error)

  return (
    <section className="scenario-comparison">
      <header className="scenario-comparison__header">
        <h2 className="scenario-comparison__title">Comparação de cenários</h2>
        <p className="scenario-comparison__subtitle">
          Só as premissas que mudam entre os cenários aparecem na tabela
        </p>
      </header>

      <div className="scenario-comparison__scroll">
        <table className="scenario-comparison__table">
          <caption className="scenario-comparison__caption">
            Premissas e resultados dos cenários Base, Otimista e Pessimista
          </caption>
          <thead>
            <tr>
              <th
                scope="col"
                className="scenario-comparison__head scenario-comparison__head--label"
              >
                R$ milhões
              </th>
              {SCENARIO_IDS.map((id) => (
                <th
                  key={id}
                  scope="col"
                  className={`scenario-comparison__head${id === activeId ? ' scenario-comparison__head--active' : ''}`}
                >
                  {SCENARIO_LABELS[id]}
                  {id === activeId && (
                    <span className="scenario-comparison__badge">em edição</span>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {differing.map((row) => (
              <tr key={row.key} className="scenario-comparison__row">
                <th scope="row" className="scenario-comparison__label">
                  {row.label}
                </th>
                {SCENARIO_IDS.map((id) => (
                  <td
                    key={id}
                    className={cellClass(id, activeId, 'scenario-comparison__cell--changed')}
                  >
                    {row.values[id]}
                  </td>
                ))}
              </tr>
            ))}

            <tr className="scenario-comparison__row scenario-comparison__row--first-result">
              <th scope="row" className="scenario-comparison__label">
                Enterprise Value
              </th>
              {SCENARIO_IDS.map((id) => (
                <td key={id} className={cellClass(id, activeId)}>
                  {resultText(itemById[id], 'enterpriseValue', formatMillions)}
                </td>
              ))}
            </tr>
            <tr className="scenario-comparison__row">
              <th scope="row" className="scenario-comparison__label">
                Equity Value
              </th>
              {SCENARIO_IDS.map((id) => (
                <td key={id} className={cellClass(id, activeId)}>
                  {resultText(itemById[id], 'equityValue', formatMillions)}
                </td>
              ))}
            </tr>
            <tr className="scenario-comparison__row scenario-comparison__row--highlighted">
              <th scope="row" className="scenario-comparison__label">
                Valor por ação
              </th>
              {SCENARIO_IDS.map((id) => (
                <td key={id} className={cellClass(id, activeId, 'scenario-comparison__cell--strong')}>
                  {resultText(itemById[id], 'valuePerShare', formatCurrency)}
                </td>
              ))}
            </tr>
            <tr className="scenario-comparison__row">
              <th scope="row" className="scenario-comparison__label">
                Variação vs Base
              </th>
              {SCENARIO_IDS.map((id) => (
                <td key={id} className={cellClass(id, activeId)}>
                  {id === comparison.baseId
                    ? 'base'
                    : formatDelta(itemById[id].deltaVsBase)}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      {failed.length > 0 && (
        <ul className="scenario-comparison__errors">
          {failed.map((item) => (
            <li key={item.id}>
              <strong>{SCENARIO_LABELS[item.id]}:</strong> {item.error}
            </li>
          ))}
        </ul>
      )}

      <p className="scenario-comparison__note">
        {differing.length === 0
          ? 'Os três cenários têm as mesmas premissas. '
          : equalLabels.length > 0 &&
            `Iguais nos três cenários: ${equalLabels.join(', ')}. `}
        O crescimento mostra o ano 1 e o ano 5. Dívida líquida e ações valem para
        os três cenários.
      </p>
    </section>
  )
}

export default ScenarioComparison