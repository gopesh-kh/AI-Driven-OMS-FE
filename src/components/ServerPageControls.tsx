import { ChevronLeft, ChevronRight } from 'lucide-react'
import { LANGUAGE } from '../constants/language'
import { TABLE_COPY, TABLE_PAGE_SIZES } from '../constants/table'
import { useLanguage } from '../hooks/useLanguage'
import type { PaginationMeta } from '../services/interfaces/PaginationMeta'
import { Button } from './ui/button'

interface ServerPageControlsProps {
  pagination: PaginationMeta
  busy: boolean
  onPage: (page: number) => void
  onPageSize: (size: number) => void
}

export function ServerPageControls({
  pagination,
  busy,
  onPage,
  onPageSize,
}: ServerPageControlsProps) {
  const { language, t } = useLanguage()
  const { page, pageSize, totalPages, totalCount } = pagination
  const inHindi = language === LANGUAGE.hindi
  const indicator = inHindi ? TABLE_COPY.hindiPageIndicator : TABLE_COPY.pageIndicator
  const count = inHindi ? TABLE_COPY.hindiRecordCount : TABLE_COPY.recordCount

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
      <label className="flex items-center gap-2">
        {t(TABLE_COPY.rowsPerPage)}
        <select
          className="rounded-md border bg-card px-2 py-1"
          value={pageSize}
          disabled={busy}
          onChange={(event) => onPageSize(Number(event.target.value))}
        >
          {TABLE_PAGE_SIZES.map((size) => (
            <option value={size} key={size}>
              {size}
            </option>
          ))}
        </select>
      </label>
      <div className="flex items-center gap-2">
        <span aria-live="polite">
          {count(totalCount)} · {indicator(page, Math.max(1, totalPages))}
        </span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          aria-label={t(TABLE_COPY.previousPage)}
          disabled={busy || page <= 1}
          onClick={() => onPage(page - 1)}
        >
          <ChevronLeft aria-hidden="true" />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          aria-label={t(TABLE_COPY.nextPage)}
          disabled={busy || page >= totalPages}
          onClick={() => onPage(page + 1)}
        >
          <ChevronRight aria-hidden="true" />
        </Button>
      </div>
    </div>
  )
}
