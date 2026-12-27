import exampleCompany from '@/data/example-company.json'
import Header from '@/components/Header/Header'
import PremisesPanel from '@/components/PremisesPanel/PremisesPanel'
import { useDcf } from '@/hooks/useDcf'
import { formatCurrency } from '@/utils/format'
import './App.css'

function App() {
  const {
    company,
    assumptions,
    result,
    error,
    setAssumption,
    setGrowthRate,
    setCompanyField,
  } = useDcf(exampleCompany.company, exampleCompany.assumptions)

  return (
    <div className="app">
      <Header
        companyName={exampleCompany.name}
        illustrative={exampleCompany.illustrative}
      />
      <div className="app__layout">
        <aside className="app__aside">
          <PremisesPanel
            company={company}
            assumptions={assumptions}
            error={error}
            onAssumptionChange={setAssumption}
            onGrowthRateChange={setGrowthRate}
            onCompanyChange={setCompanyField}
          />
        </aside>
        <main className="app__main">
          {/* Provisório: os cartões de resultado e a tabela entram nos próximos passos. */}
          <p className="app__placeholder">
            {result
              ? `Valor por ação: ${formatCurrency(result.valuePerShare)}`
              : 'Ajuste o WACC e o g para ver o resultado.'}
          </p>
        </main>
      </div>
    </div>
  )
}

export default App