import { workspacesApi } from '@/api'
import comparables from '@/data/comparables.json'
import exampleCompany from '@/data/example-company.json'
import ComparisonChart from '@/components/ComparisonChart/ComparisonChart'
import Header from '@/components/Header/Header'
import PremisesPanel from '@/components/PremisesPanel/PremisesPanel'
import ProjectionTable from '@/components/ProjectionTable/ProjectionTable'
import ResultCards from '@/components/ResultCards/ResultCards'
import ScenarioComparison from '@/components/ScenarioComparison/ScenarioComparison'
import SensitivityTable from '@/components/SensitivityTable/SensitivityTable'
import TornadoChart from '@/components/TornadoChart/TornadoChart'
import { createWorkspace } from '@/domain/workspace'
import { useCloudWorkspaces } from '@/hooks/useCloudWorkspaces'
import { useDcf } from '@/hooks/useDcf'
import './App.css'

const initialWorkspace = createWorkspace(
  exampleCompany.company,
  exampleCompany.assumptions,
  exampleCompany.scenarioAdjustments,
)

function App() {
  const {
    workspace,
    isPristine,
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
    resetWorkspace,
    setAssumption,
    setGrowthRate,
    setCompanyField,
    loadWorkspace,
  } = useDcf(initialWorkspace)

  const cloud = useCloudWorkspaces({
    api: workspacesApi,
    workspace,
    loadWorkspace,
    isPristine,
  })

  return (
    <div className="app">
      <Header
        companyName={exampleCompany.name}
        illustrative={exampleCompany.illustrative}
        cloud={cloud}
      />
      <div className="app__layout">
        <aside className="app__aside">
          <PremisesPanel
            company={company}
            assumptions={assumptions}
            activeId={activeId}
            error={error}
            onScenarioChange={setActiveScenario}
            onReset={resetWorkspace}
            onAssumptionChange={setAssumption}
            onGrowthRateChange={setGrowthRate}
            onCompanyChange={setCompanyField}
          />
        </aside>
        <main className="app__main">
          {result ? (
            <div className="app__results">
              <ResultCards result={result} company={company} />
              <ScenarioComparison
                scenarios={scenarios}
                comparison={comparison}
                activeId={activeId}
              />
              <ComparisonChart result={result} peers={comparables} />
              <ProjectionTable result={result} />
              <SensitivityTable grid={sensitivity} />
              <TornadoChart tornado={tornado} />
            </div>
          ) : (
            <p className="app__empty">
              Corrija as premissas indicadas no painel para ver o resultado.
            </p>
          )}
        </main>
      </div>
    </div>
  )
}

export default App