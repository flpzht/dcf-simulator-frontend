import NumberField from '@/components/NumberField/NumberField'
import Slider from '@/components/Slider/Slider'
import { fractionToPoints, pointsToFraction } from '@/utils/format'
import './PremisesPanel.css'

/**
 * Painel de premissas. Mostra os percentuais como o analista os lê (10,0%)
 * e devolve ao motor frações (0.10).
 */
function PremisesPanel({
  company,
  assumptions,
  error,
  onAssumptionChange,
  onGrowthRateChange,
  onCompanyChange,
}) {
  return (
    <section className="premises-panel">
      <header className="premises-panel__header">
        <h2 className="premises-panel__title">Premissas</h2>
        <p className="premises-panel__subtitle">
          Ajuste e veja o resultado na hora
        </p>
      </header>

      <div className="premises-panel__body">
        <fieldset className="premises-panel__group">
          <legend className="premises-panel__legend">
            Crescimento da receita (a.a.)
          </legend>
          <div className="premises-panel__row">
            {assumptions.growthRates.map((rate, index) => (
              <NumberField
                key={index}
                id={`growth-${index + 1}`}
                label={`Ano ${index + 1}`}
                value={fractionToPoints(rate)}
                suffix="%"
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
          min={10}
          max={40}
          step={0.5}
          onChange={(value) => onAssumptionChange('ebitdaMargin', value)}
        />
        <Slider
          id="capex"
          label="Capex (% da receita)"
          value={assumptions.capexPct}
          min={1}
          max={12}
          step={0.5}
          onChange={(value) => onAssumptionChange('capexPct', value)}
        />
        <Slider
          id="depreciation"
          label="Depreciação (% da receita)"
          value={assumptions.depreciationPct}
          min={1}
          max={10}
          step={0.5}
          onChange={(value) => onAssumptionChange('depreciationPct', value)}
        />
        <Slider
          id="working-capital"
          label="Capital de giro (% da receita)"
          value={assumptions.workingCapitalPct}
          min={0}
          max={30}
          step={1}
          onChange={(value) => onAssumptionChange('workingCapitalPct', value)}
        />
        <Slider
          id="tax-rate"
          label="Alíquota de imposto"
          value={assumptions.taxRate}
          min={0}
          max={50}
          step={1}
          onChange={(value) => onAssumptionChange('taxRate', value)}
        />

        <hr className="premises-panel__divider" />

        <Slider
          id="wacc"
          label="WACC"
          value={assumptions.wacc}
          min={6}
          max={20}
          step={0.25}
          onChange={(value) => onAssumptionChange('wacc', value)}
        />
        <Slider
          id="perpetuity-growth"
          label="g na perpetuidade"
          value={assumptions.g}
          min={0}
          max={6}
          step={0.25}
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