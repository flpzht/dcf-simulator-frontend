import NumberField from '@/components/NumberField/NumberField'
import ScenarioSelector from '@/components/ScenarioSelector/ScenarioSelector'
import Slider from '@/components/Slider/Slider'
import { fractionToPoints, pointsToFraction } from '@/utils/format'
import './PremisesPanel.css'

const GROWTH_MIN = -99
const GROWTH_MAX = 100
const SHARES_MAX = 100000

// Limites de digitação: barram valores impossíveis e erros comuns de unidade.
function validateGrowth(points) {
  return points < GROWTH_MIN || points > GROWTH_MAX
    ? `Use de ${GROWTH_MIN} a ${GROWTH_MAX}.`
    : null
}

function validateShares(value) {
  if (value <= 0) return 'Use um valor maior que zero.'
  if (value > SHARES_MAX) return 'Informe em milhões (máx. 100.000).'
  return null
}

/**
 * Painel de premissas do cenário ativo. Mostra os percentuais como o analista
 * os lê (10,0%) e devolve ao motor frações (0.10). Dívida líquida e ações valem
 * para os três cenários.
 */
function PremisesPanel({
  company,
  assumptions,
  activeId,
  error,
  onScenarioChange,
  onReset,
  onAssumptionChange,
  onGrowthRateChange,
  onCompanyChange,
}) {
  return (
    <section className="premises-panel">
      <header className="premises-panel__header">
        <div className="premises-panel__heading">
          <h2 className="premises-panel__title">Premissas</h2>
          <button
            type="button"
            className="premises-panel__reset"
            onClick={onReset}
          >
            Restaurar padrão
          </button>
        </div>
        <p className="premises-panel__subtitle">
          Ajuste e veja o resultado na hora
        </p>
      </header>

      <div className="premises-panel__body">
        <ScenarioSelector activeId={activeId} onSelect={onScenarioChange} />

        <fieldset className="premises-panel__group">
          <legend className="premises-panel__legend">
            Crescimento da receita (% a.a.)
          </legend>
          <div className="premises-panel__row premises-panel__row--growth">
            {assumptions.growthRates.map((rate, index) => (
              <NumberField
                key={index}
                id={`growth-${index + 1}`}
                label={`Ano ${index + 1}`}
                value={fractionToPoints(rate)}
                compact
                validate={validateGrowth}
                onChange={(points) =>
                  onGrowthRateChange(index, pointsToFraction(points))
                }
              />
            ))}
          </div>
        </fieldset>

        <Slider
          id="ebitda-margin"
          label="Margem EBITDA"
          value={assumptions.ebitdaMargin}
          min={-20}
          max={80}
          step={0.5}
          inputMin={-100}
          inputMax={100}
          onChange={(value) => onAssumptionChange('ebitdaMargin', value)}
        />
        <Slider
          id="capex"
          label="Capex (% da receita)"
          value={assumptions.capexPct}
          min={0}
          max={30}
          step={0.5}
          inputMin={0}
          inputMax={100}
          onChange={(value) => onAssumptionChange('capexPct', value)}
        />
        <Slider
          id="depreciation"
          label="Depreciação (% da receita)"
          value={assumptions.depreciationPct}
          min={0}
          max={20}
          step={0.5}
          inputMin={0}
          inputMax={100}
          onChange={(value) => onAssumptionChange('depreciationPct', value)}
        />
        <Slider
          id="working-capital"
          label="Capital de giro (% da receita)"
          value={assumptions.workingCapitalPct}
          min={-20}
          max={40}
          step={1}
          inputMin={-100}
          inputMax={100}
          onChange={(value) => onAssumptionChange('workingCapitalPct', value)}
        />
        <Slider
          id="tax-rate"
          label="Alíquota de imposto"
          value={assumptions.taxRate}
          min={0}
          max={50}
          step={1}
          inputMin={0}
          inputMax={100}
          onChange={(value) => onAssumptionChange('taxRate', value)}
        />

        <hr className="premises-panel__divider" />

        <Slider
          id="wacc"
          label="WACC"
          value={assumptions.wacc}
          min={4}
          max={30}
          step={0.25}
          inputMin={1}
          inputMax={50}
          onChange={(value) => onAssumptionChange('wacc', value)}
        />
        <Slider
          id="perpetuity-growth"
          label="g na perpetuidade"
          value={assumptions.g}
          min={-2}
          max={8}
          step={0.25}
          inputMin={-10}
          inputMax={10}
          onChange={(value) => onAssumptionChange('g', value)}
        />

        {error && (
          <p className="premises-panel__error" role="alert">
            {error}
          </p>
        )}

        <hr className="premises-panel__divider" />

        <div className="premises-panel__row">
          <NumberField
            id="net-debt"
            label="Dívida líquida"
            value={company.netDebt}
            suffix="R$ mi"
            digits={0}
            onChange={(value) => onCompanyChange('netDebt', value)}
          />
          <NumberField
            id="shares"
            label="Ações"
            value={company.shares}
            suffix="mi"
            digits={0}
            validate={validateShares}
            onChange={(value) => onCompanyChange('shares', value)}
          />
        </div>

        <p className="premises-panel__note">
          Convenção de desconto: fim de ano.
        </p>
      </div>
    </section>
  )
}

export default PremisesPanel