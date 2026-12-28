import { AI_COPY, AI_EXPORT_HEADERS } from '../constants/ai'
import { useLanguage } from '../hooks/useLanguage'
import type { AiAskResponse } from '../services/interfaces/AiAskResponse'
import { ExportMenu } from './ui/export-menu'

export function AiAnswerDetails({ response }: { response: AiAskResponse }) {
  const { t } = useLanguage()
  const { dataTable, insights, summary, answer } = response
  const hasBacktest = insights.some((item) => item.backtestErrorUnits != null)
  const columns =
    dataTable?.columns ??
    (hasBacktest ? [...AI_EXPORT_HEADERS, AI_COPY.colBacktest] : AI_EXPORT_HEADERS)
  const rows =
    dataTable?.rows ??
    insights.map((item) => [
      item.label,
      item.value,
      item.detail,
      ...(hasBacktest
        ? [item.backtestErrorUnits == null ? null : AI_COPY.backtest(item.backtestErrorUnits)]
        : []),
    ])
  const title = t(dataTable?.title ?? AI_COPY.sourceData)

  return (
    <div className="grid min-w-0 gap-3">
      <p className="text-sm leading-relaxed">{t(answer)}</p>
      {summary && (
        <div className="space-y-1">
          <p className="font-medium text-sm">{t(AI_COPY.modelSummary)}</p>
          <p className="text-sm leading-relaxed">{summary}</p>
        </div>
      )}
      {dataTable?.note && <p className="text-muted-foreground text-xs">{t(dataTable.note)}</p>}
      {rows.length > 0 ? (
        <>
          <div className="overflow-auto rounded-lg border bg-card">
            <table className="w-full text-left text-xs">
              <caption className="px-3 py-2 text-left font-medium">{title}</caption>
              <thead className="border-b bg-muted/60 text-muted-foreground">
                <tr>
                  {columns.map((column) => (
                    <th scope="col" key={column} className="px-3 py-2 font-medium">
                      {t(column)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y">
                {rows.map((row, rowIndex) => (
                  <tr key={rowIndex}>
                    {row.map((value, columnIndex) => (
                      <td key={columns[columnIndex]} className="px-3 py-2 tabular-nums">
                        {value}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ExportMenu
            exportTitle={title}
            getData={() => ({
              headers: columns.map(t),
              rows: rows.map((row) => row.map((value) => value ?? '')),
            })}
          />
        </>
      ) : dataTable ? (
        <p className="text-muted-foreground text-sm">{t(AI_COPY.noData)}</p>
      ) : null}
    </div>
  )
}
