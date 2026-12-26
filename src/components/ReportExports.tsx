import { useLanguage } from '../hooks/useLanguage'
import { inventoryApi } from '../services/api'
import { reportRows, reportCsv, downloadReport } from '../helpers/reporting'
import { reportWorkbook, printRows } from '../services/valuation'
import { REPORTING } from '../constants/reporting'
import { COPY } from '../constants/copy'
import { VALUATION } from '../constants/valuation'
import { HTTP_METHODS } from '../constants/api'
import { Button } from './ui/button'
import { toast } from '../services/toast'
export function ReportExports({ path, title }: { path: string; title: string }) {
  const { t } = useLanguage()
  const [getReport, { isLoading, reset }] = inventoryApi.useExecuteMutation()
  async function save(label: string) {
    try {
      const rows: unknown = await getReport({ path, method: HTTP_METHODS.get }).unwrap()
      if (!Array.isArray(rows) || !rows.length) throw new Error()
      if (label === VALUATION.print) printRows(reportRows(rows), title)
      else if (label === VALUATION.spreadsheet)
        await (await reportWorkbook(reportRows(rows))).toFile(REPORTING.workbook)
      else downloadReport(reportCsv(rows), REPORTING.csvFile, REPORTING.mime)
    } catch {
      toast.error(COPY.failed)
    } finally {
      reset()
    }
  }
  return (
    <div className="flex flex-wrap gap-2">
      {[REPORTING.csv, VALUATION.spreadsheet, VALUATION.print].map((label) => (
        <Button type="button" key={label} disabled={isLoading} onClick={() => void save(label)}>
          {t(label)}
        </Button>
      ))}
    </div>
  )
}
