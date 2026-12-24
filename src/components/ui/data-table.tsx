import { useMemo, useState, type ReactNode } from 'react'
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
} from '@tanstack/react-table'
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Search, X } from 'lucide-react'
import { TABLE_COPY, TABLE_PAGE_SIZES } from '../../constants/table'
import { Button } from './button'
import { Input } from './input'
import { cn } from '../../helpers/styles'

export interface DataTableProps<TData extends Record<string, unknown>> {
  data: TData[]
  columns: ColumnDef<TData, unknown>[]
  searchPlaceholder?: string
  emptyMessage?: string
  defaultPageSize?: number
}

export function DataTable<TData extends Record<string, unknown>>({
  data,
  columns,
  searchPlaceholder = TABLE_COPY.defaultSearchPlaceholder,
  emptyMessage = TABLE_COPY.defaultEmptyMessage,
  defaultPageSize = TABLE_PAGE_SIZES[0],
}: DataTableProps<TData>) {
  const [sorting, setSorting] = useState<SortingState>([])
  const [globalFilter, setGlobalFilter] = useState('')

  const safeData = useMemo(() => data, [data])
  const safeColumns = useMemo(() => columns, [columns])

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data: safeData,
    columns: safeColumns,
    state: { sorting, globalFilter },
    initialState: { pagination: { pageSize: defaultPageSize } },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  })

  const filteredCount = table.getFilteredRowModel().rows.length
  const pageIndex = table.getState().pagination.pageIndex
  const pageCount = Math.max(1, table.getPageCount())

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
        <span className="text-muted-foreground text-xs">
          {TABLE_COPY.recordCount(filteredCount)}
        </span>
      </div>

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
                            {
                              flexRender(
                                header.column.columnDef.header,
                                header.getContext(),
                              ) as ReactNode
                            }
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
                        flexRender(header.column.columnDef.header, header.getContext())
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
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="whitespace-nowrap px-4 py-2.5">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 text-muted-foreground">
          <span>{TABLE_COPY.rowsPerPage}</span>
          <select
            aria-label={TABLE_COPY.rowsPerPage}
            value={table.getState().pagination.pageSize}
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
