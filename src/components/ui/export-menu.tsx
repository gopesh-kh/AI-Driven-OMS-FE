import { useEffect, useRef, useState } from 'react'
import { ChevronDown, Download, FileSpreadsheet, FileText } from 'lucide-react'
import { TABLE_COPY } from '../../constants/table'
import { useLanguage } from '../../hooks/useLanguage'
import { exportRowsAsCsv, exportRowsAsExcel, exportRowsAsPdf } from '../../helpers/tableExport'
import { toast } from '../../services/toast'
import { Button } from './button'

export interface ExportMenuProps {
  disabled?: boolean
  getData: () => { headers: readonly string[]; rows: readonly string[][] }
  exportTitle: string
}

export function ExportMenu({ disabled = false, getData, exportTitle }: ExportMenuProps) {
  const { t } = useLanguage()
  const [open, setOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) {
      return
    }
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    window.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      window.removeEventListener('keydown', handleEscape)
    }
  }, [open])

  const runExport = (format: 'csv' | 'excel' | 'pdf') => {
    const { headers, rows } = getData()
    setOpen(false)
    if (format === 'csv') {
      exportRowsAsCsv(headers, rows, exportTitle)
    } else if (format === 'excel') {
      exportRowsAsExcel(headers, rows, exportTitle)
    } else if (!exportRowsAsPdf(headers, rows, exportTitle)) {
      toast.warning(t(TABLE_COPY.pdfBlockedWarning))
    }
  }

  return (
    <div ref={menuRef} className="relative inline-block">
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={disabled}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        <Download className="size-3.5" aria-hidden="true" />
        <span>{t(TABLE_COPY.exportLabel)}</span>
        <ChevronDown className="size-3.5 opacity-70" aria-hidden="true" />
      </Button>

      {open && (
        <div
          role="menu"
          className="absolute left-0 z-30 mt-1.5 w-44 max-w-[calc(100vw-2rem)] overflow-hidden rounded-lg border bg-card p-1 shadow-lg sm:right-0 sm:left-auto"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => runExport('csv')}
            className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-xs hover:bg-muted"
          >
            <Download className="size-3.5 text-muted-foreground" aria-hidden="true" />
            <span>{t(TABLE_COPY.exportCsv)}</span>
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => runExport('excel')}
            className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-xs hover:bg-muted"
          >
            <FileSpreadsheet className="size-3.5 text-success" aria-hidden="true" />
            <span>{t(TABLE_COPY.exportExcel)}</span>
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => runExport('pdf')}
            className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-xs hover:bg-muted"
          >
            <FileText className="size-3.5 text-destructive" aria-hidden="true" />
            <span>{t(TABLE_COPY.exportPdf)}</span>
          </button>
        </div>
      )}
    </div>
  )
}
