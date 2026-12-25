import { useState } from 'react'
import { inventoryApi } from '../services/api'
import { WORKSPACE_COPY } from '../constants/workspace'
import { COPY } from '../constants/copy'
import { VALUATION } from '../constants/valuation'
import { printValuation, valuationWorkbook } from '../services/valuation'
import { toast } from '../services/toast'
import { Button } from './ui/button'

export function ValuationDownload({ data }: { data: unknown }) {
  const [download, { reset }] = inventoryApi.useValuationCsvMutation()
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
      save: async () => (await valuationWorkbook(data)).toFile(VALUATION.file),
    },
    { label: VALUATION.print, save: () => printValuation(data) },
  ]
  async function run(save: () => void | Promise<void>) {
    setBusy(true)
    try {
      await save()
    } catch {
      toast.error(COPY.failed)
    } finally {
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
          {label}
        </Button>
      ))}
    </div>
  )
}
