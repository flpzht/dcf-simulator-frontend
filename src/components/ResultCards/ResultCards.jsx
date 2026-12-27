import ResultCard from '@/components/ResultCard/ResultCard'
import {
  formatCurrency,
  formatMillions,
  formatNumber,
  formatPercent,
} from '@/utils/format'
import './ResultCards.css'

/** Texto da ponte do EV até o Equity Value, conforme o sinal da dívida líquida. */
function equityCaption(netDebt) {
  return netDebt >= 0
    ? `EV menos dívida líquida de ${formatMillions(netDebt)}`
    : `EV mais caixa líquido de ${formatMillions(-netDebt)}`
}

/** Peso do valor terminal no EV; sem sentido quando o EV não é positivo. */
function terminalCaption(result) {
  if (result.enterpriseValue <= 0) return 'Valor presente do valor terminal'

  const share = result.presentValueOfTerminal / result.enterpriseValue
  return `VP do VT: ${formatPercent(share)} do EV`
}

function ResultCards({ result, company }) {
  return (
    <div className="result-cards">
      <ResultCard
        title="Enterprise Value"
        value={formatMillions(result.enterpriseValue)}
        caption="VP do FCFF + VP do valor terminal"
      />
      <ResultCard
        title="Equity Value"
        value={formatMillions(result.equityValue)}
        caption={equityCaption(company.netDebt)}
      />
      <ResultCard
        highlighted
        title="Valor por ação"
        value={formatCurrency(result.valuePerShare)}
        caption={`Equity Value ÷ ${formatNumber(company.shares, 0)} mi de ações`}
      />
      <ResultCard
        title="Valor terminal"
        value={formatMillions(result.terminalValue)}
        caption={terminalCaption(result)}
      />
    </div>
  )
}

export default ResultCards