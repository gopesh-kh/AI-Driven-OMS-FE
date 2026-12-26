import { useMemo, useState } from 'react'
import {
  columnFilteringFeature,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFn_includesString,
  globalFilteringFeature,
  rowPaginationFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  sortFn_datetime,
  sortFn_text,
  tableFeatures,
  useTable,
  type ColumnDef,
  type SortingState,
} from '@tanstack/react-table'
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Download,
  FileSpreadsheet,
  FileText,
  LayoutGrid,
  Search,
  Table2,
  X,
} from 'lucide-react'
import { TABLE_COPY, TABLE_PAGE_SIZES } from '../../constants/table'
import { useViewMode } from '../../hooks/useViewMode'
import { exportRowsAsCsv, exportRowsAsExcel, exportRowsAsPdf } from '../../helpers/tableExport'
import { Button } from './button'
import { Input } from './input'
import { cn } from '../../helpers/styles'

const dataTableFeatures = tableFeatures({
  rowSortingFeature,
  columnFilteringFeature,
  globalFilteringFeature,
  rowPaginationFeature,
  filteredRowModel: createFilteredRowModel(),
  sortedRowModel: createSortedRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  filterFns: { includesString: filterFn_includesString },
  sortFns: {
    alphanumeric: sortFn_alphanumeric,
    basic: sortFn_basic,
    datetime: sortFn_datetime,
    text: sortFn_text,
  },
})

export type DataTableFeatures = typeof dataTableFeatures
export type DataTableColumnDef<TData extends Record<string, unknown>> = ColumnDef<
  DataTableFeatures,
  TData,
  unknown
>

export interface DataTableProps<TData extends Record<string, unknown>> {
  data: TData[]
  columns: DataTableColumnDef<TData>[]
  searchPlaceholder?: string
  emptyMessage?: string
  defaultPageSize?: number
  exportTitle?: string
}

export function DataTable<TData extends Record<string, unknown>>({
  data,
  columns,
  searchPlaceholder = TABLE_COPY.defaultSearchPlaceholder,
  emptyMessage = TABLE_COPY.defaultEmptyMessage,
  defaultPageSize = TABLE_PAGE_SIZES[0],
  exportTitle = TABLE_COPY.defaultExportName,
}: DataTableProps<TData>) {
  const [sorting, setSorting] = useState<SortingState>([])
  const [globalFilter, setGlobalFilter] = useState('')
  const { viewMode, setViewMode } = useViewMode('table')

  const safeData = useMemo(() => data, [data])
  const safeColumns = useMemo(() => columns, [columns])

  const table = useTable({
    features: dataTableFeatures,
    data: safeData,
    columns: safeColumns,
    globalFilterFn: 'includesString',
    state: { sorting, globalFilter },
    initialState: { pagination: { pageIndex: 0, pageSize: defaultPageSize } },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
  })

  const filteredRows = table.getFilteredRowModel().rows
  const filteredCount = filteredRows.length
  const pageIndex = table.state.pagination.pageIndex
  const pageSize = table.state.pagination.pageSize
  const pageCount = Math.max(1, table.getPageCount())

  function getExportPayload() {
    const exportColumns = table.getAllLeafColumns().filter((col) => col.id !== 'actions')
    const headers = exportColumns.map((col) =>
      typeof col.columnDef.header === 'string' ? col.columnDef.header : col.id,
    )
    const rows = filteredRows.map((row) =>
      exportColumns.map((col) => {
        const value = row.getValue(col.id)
        if (value === null || value === undefined) return ''
        return typeof value === 'object' ? JSON.stringify(value) : String(value)
      }),
    )
    return { headers, rows }
  }

  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="relative w-full max-w-xs">
          <Search
            className="-translate-y-1/2 pointer-events-none absolute top-1/2 left-2.5 size-4 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            value={globalFilter}
            aria-label={searchPlaceholder}
            placeholder={searchPlaceholder}
            onChange={(event) => setGlobalFilter(event.target.value)}
            className="h-9 bg-card pr-8 pl-8 text-xs"
          />
          {globalFilter && (
            <button
              type="button"
              aria-label={TABLE_COPY.clearSearch}
              onClick={() => setGlobalFilter('')}
              className="-translate-y-1/2 absolute top-1/2 right-2 rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="size-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-muted-foreground text-xs">
            {TABLE_COPY.recordCount(filteredCount)}
          </span>

          <div className="inline-flex rounded-md border bg-muted/40 p-0.5">
            <button
              type="button"
              aria-pressed={viewMode === 'table'}
              onClick={() => setViewMode('table')}
              className={cn(
                'inline-flex items-center gap-1 rounded px-2 py-1 font-medium text-xs transition-colors',
                viewMode === 'table'
                  ? 'bg-card text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              <Table2 className="size-3.5" aria-hidden="true" />
              <span>{TABLE_COPY.viewTable}</span>
            </button>
            <button
              type="button"
              aria-pressed={viewMode === 'cards'}
              onClick={() => setViewMode('cards')}
              className={cn(
                'inline-flex items-center gap-1 rounded px-2 py-1 font-medium text-xs transition-colors',
                viewMode === 'cards'
                  ? 'bg-card text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              <LayoutGrid className="size-3.5" aria-hidden="true" />
              <span>{TABLE_COPY.viewCards}</span>
            </button>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={filteredCount === 0}
            onClick={() => {
              const { headers, rows } = getExportPayload()
              exportRowsAsCsv(headers, rows, exportTitle)
            }}
          >
            <Download className="size-3.5" aria-hidden="true" />
            <span>{TABLE_COPY.exportCsv}</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={filteredCount === 0}
            onClick={() => {
              const { headers, rows } = getExportPayload()
              exportRowsAsExcel(headers, rows, exportTitle)
            }}
          >
            <FileSpreadsheet className="size-3.5" aria-hidden="true" />
            <span>{TABLE_COPY.exportExcel}</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={filteredCount === 0}
            onClick={() => {
              const { headers, rows } = getExportPayload()
              exportRowsAsPdf(headers, rows, exportTitle)
            }}
          >
            <FileText className="size-3.5" aria-hidden="true" />
            <span>{TABLE_COPY.exportPdf}</span>
          </Button>
        </div>
      </div>

      {viewMode === 'cards' ? (
        table.getRowModel().rows.length === 0 ? (
          <p className="rounded-lg border px-4 py-8 text-center text-muted-foreground text-sm">
            {emptyMessage}
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {table.getRowModel().rows.map((row) => (
              <div key={row.id} className="grid gap-2 rounded-xl border bg-card p-4 shadow-xs">
                {row.getAllCells().map((cell) => {
                  const headerLabel =
                    typeof cell.column.columnDef.header === 'string'
                      ? cell.column.columnDef.header
                      : cell.column.id
                  return (
                    <div key={cell.id} className="flex items-start justify-between gap-3 text-xs">
                      <span className="shrink-0 text-muted-foreground">{headerLabel}</span>
                      <span className="text-right font-medium text-foreground">
                        <table.FlexRender cell={cell} />
                      </span>
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
        )
      ) : (
        <div className="max-h-[34rem] overflow-auto rounded-lg border">
          <table className="w-full text-left text-sm">
            <thead className="sticky top-0 z-10 border-b bg-muted/95 text-muted-foreground text-xs backdrop-blur">
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map((header) => {
                    const canSort = header.column.getCanSort()
                    const sortDir = header.column.getIsSorted()
                    const ariaSort =
                      sortDir === 'asc' ? 'ascending' : sortDir === 'desc' ? 'descending' : 'none'

                    return (
                      <th
                        key={header.id}
                        scope="col"
                        aria-sort={canSort ? ariaSort : undefined}
                        className="whitespace-nowrap px-4 py-2.5 font-medium"
                      >
                        {header.isPlaceholder ? null : canSort ? (
                          <button
                            type="button"
                            onClick={header.column.getToggleSortingHandler()}
                            className={cn(
                              'inline-flex items-center gap-1.5 rounded hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                              sortDir && 'text-foreground',
                            )}
                          >
                            <span>
                              <table.FlexRender header={header} />
                            </span>
                            {sortDir === 'asc' ? (
                              <ArrowUp className="size-3.5 text-primary" aria-hidden="true" />
                            ) : sortDir === 'desc' ? (
                              <ArrowDown className="size-3.5 text-primary" aria-hidden="true" />
                            ) : (
                              <ArrowUpDown className="size-3 opacity-50" aria-hidden="true" />
                            )}
                          </button>
                        ) : (
                          <table.FlexRender header={header} />
                        )}
                      </th>
                    )
                  })}
                </tr>
              ))}
            </thead>
            <tbody className="divide-y">
              {table.getRowModel().rows.length === 0 ? (
                <tr>
                  <td
                    colSpan={columns.length}
                    className="px-4 py-8 text-center text-muted-foreground text-sm"
                  >
                    {emptyMessage}
                  </td>
                </tr>
              ) : (
                table.getRowModel().rows.map((row) => (
                  <tr key={row.id} className="hover:bg-muted/40">
                    {row.getAllCells().map((cell) => (
                      <td key={cell.id} className="whitespace-nowrap px-4 py-2.5">
                        <table.FlexRender cell={cell} />
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 text-muted-foreground">
          <span>{TABLE_COPY.rowsPerPage}</span>
          <select
            aria-label={TABLE_COPY.rowsPerPage}
            value={pageSize}
            onChange={(event) => table.setPageSize(Number(event.target.value))}
            className="h-8 w-auto rounded-md border bg-card px-2 text-xs"
          >
            {TABLE_PAGE_SIZES.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-muted-foreground">
            {TABLE_COPY.pageIndicator(pageIndex + 1, pageCount)}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-label={TABLE_COPY.previousPage}
            disabled={!table.getCanPreviousPage()}
            onClick={() => table.previousPage()}
          >
            <ChevronLeft className="size-3.5" aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-label={TABLE_COPY.nextPage}
            disabled={!table.getCanNextPage()}
            onClick={() => table.nextPage()}
          >
            <ChevronRight className="size-3.5" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </div>
  )
}
