import { formatAccounting, formatMillions, formatNumber } from '@/utils/format'
import './ProjectionTable.css'

/**
 * Linhas da tabela. `value` recebe a linha do ano (de `result.projection`),
 * o fator de desconto e o FCFF descontado daquele ano.
 * Saídas de caixa aparecem negativas, entre parênteses.
 */
const ROWS = [
  { label: 'Receita', value: (row) => row.revenue },
  { label: 'EBITDA', value: (row) => row.ebitda },
  { label: '(-) Depreciação', value: (row) => -row.depreciation },
  { label: 'EBIT', value: (row) => row.ebit, strong: true },
  { label: 'NOPAT (EBIT após IR)', value: (row) => row.nopat },
  { label: '(+) Depreciação', value: (row) => row.depreciation },
  { label: '(-) Capex', value: (row) => -row.capex },
  {
    label: '(-) Variação do capital de giro',
    value: (row) => -row.workingCapitalChange,
  },
  { label: 'FCFF', value: (row) => row.fcff, strong: true, highlighted: true },
  {
    label: 'Fator de desconto',
    value: (_row, factor) => factor,
    format: (value) => formatNumber(value, 4),
  },
  {
    label: 'VP do FCFF',
    value: (_row, _factor, discounted) => discounted,
    strong: true,
  },
]

function ProjectionTable({ result }) {
  const { projection, discountFactors, discountedFcffs } = result

  return (
    <section className="projection-table">
      <header className="projection-table__header">
        <h2 className="projection-table__title">Projeção do FCFF</h2>
        <p className="projection-table__subtitle">
          Fluxo de caixa livre da firma, com desconto de fim de ano
        </p>
      </header>

      <div className="projection-table__scroll">
        <table className="projection-table__table">
          <thead>
            <tr>
              <th scope="col" className="projection-table__head projection-table__head--label">
                R$ milhões
              </th>
              {projection.map((row) => (
                <th key={row.year} scope="col" className="projection-table__head">
                  Ano {row.year}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((line) => {
              const format = line.format ?? formatAccounting
              const rowClass = [
                'projection-table__row',
                line.strong && 'projection-table__row--strong',
                line.highlighted && 'projection-table__row--highlighted',
              ]
                .filter(Boolean)
                .join(' ')

              return (
                <tr key={line.label} className={rowClass}>
                  <th scope="row" className="projection-table__label">
                    {line.label}
                  </th>
                  {projection.map((row, index) => (
                    <td key={row.year} className="projection-table__cell">
                      {format(
                        line.value(row, discountFactors[index], discountedFcffs[index]),
                      )}
                    </td>
                  ))}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <p className="projection-table__note">
        Soma do VP dos FCFF: {formatMillions(result.presentValueOfFcffs, 1)}.
        Valor terminal (Gordon): FCFF do ano {projection.length} × (1 + g) ÷
        (WACC − g) = {formatMillions(result.terminalValue, 1)}; VP do VT ={' '}
        {formatMillions(result.presentValueOfTerminal, 1)}.
      </p>
    </section>
  )
}

export default ProjectionTable