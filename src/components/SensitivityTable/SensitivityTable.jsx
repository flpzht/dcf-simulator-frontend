import { useId } from 'react'
import { formatNumber, formatPercent } from '@/utils/format'
import { heatLevel } from '@/utils/heatmap'
import './SensitivityTable.css'

const LEVELS = 5

/**
 * Tabela de sensibilidade do valor por ação a WACC (linhas) e g (colunas),
 * com mapa de calor: quanto mais escura a célula, maior o valor.
 * O contorno laranja marca as premissas atuais.
 *
 * @param {{ waccs: number[], gs: number[], values: (number|null)[][],
 *   baseRow: number, baseCol: number }} grid Saída de `buildSensitivityGrid`.
 */
function SensitivityTable({ grid }) {
  const titleId = useId()
  const { waccs, gs, values, baseRow, baseCol } = grid

  const valid = values.flat().filter((value) => value !== null)
  const min = Math.min(...valid)
  const max = Math.max(...valid)
  const hasUnavailable = valid.length < values.flat().length

  return (
    <section className="sensitivity-table">
      <header className="sensitivity-table__header">
        <h2 id={titleId} className="sensitivity-table__title">
          Sensibilidade do valor por ação
        </h2>
        <p className="sensitivity-table__subtitle">
          WACC nas linhas e g na perpetuidade nas colunas, em R$ por ação
        </p>
      </header>

      <div className="sensitivity-table__scroll">
        <table className="sensitivity-table__table" aria-labelledby={titleId}>
          <thead>
            <tr>
              <th scope="col" className="sensitivity-table__corner">
                WACC \ g
              </th>
              {gs.map((g, col) => (
                <th
                  key={g}
                  scope="col"
                  className={
                    col === baseCol
                      ? 'sensitivity-table__head sensitivity-table__head--base'
                      : 'sensitivity-table__head'
                  }
                >
                  {formatPercent(g, 1)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {values.map((row, rowIndex) => (
              <tr key={waccs[rowIndex]}>
                <th
                  scope="row"
                  className={
                    rowIndex === baseRow
                      ? 'sensitivity-table__head sensitivity-table__head--base'
                      : 'sensitivity-table__head'
                  }
                >
                  {formatPercent(waccs[rowIndex], 1)}
                </th>
                {row.map((value, col) => {
                  const isBase = rowIndex === baseRow && col === baseCol
                  const classes = ['sensitivity-table__cell']

                  if (value === null) {
                    classes.push('sensitivity-table__cell--unavailable')
                  } else {
                    classes.push(
                      `sensitivity-table__cell--level-${heatLevel(value, min, max, LEVELS)}`,
                    )
                  }
                  if (isBase) classes.push('sensitivity-table__cell--base')

                  return (
                    <td key={gs[col]} className={classes.join(' ')}>
                      {value === null ? 'n/d' : formatNumber(value, 2)}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="sensitivity-table__legend" aria-hidden="true">
        <span>Menor valor</span>
        <span className="sensitivity-table__scale">
          {Array.from({ length: LEVELS }, (_, level) => (
            <span
              key={level}
              className={`sensitivity-table__swatch sensitivity-table__cell--level-${level}`}
            />
          ))}
        </span>
        <span>Maior valor</span>
      </div>

      <p className="sensitivity-table__note">
        O contorno laranja e os cabeçalhos em negrito marcam as premissas
        atuais (WACC {formatPercent(waccs[baseRow], 1)}, g{' '}
        {formatPercent(gs[baseCol], 1)}).
        {hasUnavailable &&
          ' n/d: combinação sem valor, porque o WACC precisa ser maior que o g.'}
      </p>
    </section>
  )
}

export default SensitivityTable