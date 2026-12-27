import exampleCompany from '@/data/example-company.json'
import Header from '@/components/Header/Header'
import './App.css'

function App() {
  return (
    <div className="app">
      <Header
        companyName={exampleCompany.name}
        illustrative={exampleCompany.illustrative}
      />
      <main className="app__content">
        <p className="app__placeholder">
          O painel de premissas e os resultados entram nos próximos passos.
        </p>
      </main>
    </div>
  )
}

export default App