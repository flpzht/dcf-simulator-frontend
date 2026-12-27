import { SCENARIO_IDS } from '@/domain/scenarios'
import { SCENARIO_LABELS } from '@/data/scenario-labels'
import './ScenarioSelector.css'

/**
 * Escolha do cenário em edição. Usa botões de opção nativos (radio), então Tab
 * entra no grupo e as setas trocam de cenário, sem código de teclado próprio.
 */
function ScenarioSelector({ activeId, onSelect }) {
  return (
    <fieldset className="scenario-selector">
      <legend className="scenario-selector__legend">Cenário em edição</legend>
      <div className="scenario-selector__options">
        {SCENARIO_IDS.map((id) => (
          <label key={id} className="scenario-selector__option">
            <input
              className="scenario-selector__input"
              type="radio"
              name="scenario"
              value={id}
              checked={activeId === id}
              onChange={() => onSelect(id)}
            />
            <span className="scenario-selector__label">{SCENARIO_LABELS[id]}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export default ScenarioSelector