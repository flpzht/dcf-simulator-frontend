import exampleCompany from '@/data/example-company.json'
import Header from '@/components/Header/Header'
import { useDcf } from '@/hooks/useDcf'
import { formatCurrency } from '@/utils/format'
import './App.css'

function App() {
  const { result, error } = useDcf(
    exampleCompany.company,
    exampleCompany.assumptions,
  )

  return (
    <div className="app">
      <Header
        companyName={exampleCompany.name}
        illustrative={exampleCompany.illustrative}
      />
      <main className="app__content">
        {/* Provisório: o painel e os cartões de resultado entram nos próximos passos. */}
        <p className="app__placeholder">
          {error ?? `Valor por ação: ${formatCurrency(result.valuePerShare)}`}
        </p>
      </main>
    </div>
  )
}

export default App