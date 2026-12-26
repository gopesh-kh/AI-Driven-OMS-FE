import { useLanguage } from '../hooks/useLanguage'
import { API_PATHS, HTTP_METHODS } from '../constants/api'
import { useState } from 'react'
import { inventoryApi } from '../services/api'
import { WORKSPACE_COPY } from '../constants/workspace'
import { COPY } from '../constants/copy'
import { VALUATION } from '../constants/valuation'
import { printValuation, valuationWorkbook } from '../services/valuation'
import { toast } from '../services/toast'
import { Button } from './ui/button'

export function ValuationDownload({ data }: { data: unknown }) {
  const { t } = useLanguage()
  const [download, { reset }] = inventoryApi.useValuationCsvMutation()
  const [reload, { reset: clear }] = inventoryApi.useExecuteMutation()
  const current = () =>
    reload({ path: API_PATHS.reportsValuation, method: HTTP_METHODS.get }).unwrap()
  const [busy, setBusy] = useState(false)
  async function saveCsv() {
    const report = await download().unwrap()
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([report], { type: WORKSPACE_COPY.mime }))
    try {
      link.download = WORKSPACE_COPY.filename
      link.click()
    } finally {
      URL.revokeObjectURL(link.href)
      reset()
    }
  }
  const formats = [
    { label: WORKSPACE_COPY.download, save: saveCsv },
    {
      label: VALUATION.spreadsheet,
      save: async () => (await valuationWorkbook(await current())).toFile(VALUATION.file),
    },
    { label: VALUATION.print, save: async () => printValuation(await current()) },
  ]
  async function run(save: () => void | Promise<void>) {
    setBusy(true)
    try {
      await save()
    } catch {
      toast.error(COPY.failed)
    } finally {
      clear()
      setBusy(false)
    }
  }
  return (
    <div className="flex flex-wrap gap-2">
      {formats.map(({ label, save }) => (
        <Button
          key={label}
          type="button"
          disabled={busy || !Array.isArray(data)}
          onClick={() => void run(save)}
        >
          {t(label)}
        </Button>
      ))}
    </div>
  )
}
