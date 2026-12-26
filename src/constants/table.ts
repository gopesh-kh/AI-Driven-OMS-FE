export const TABLE_PAGE_SIZES = [10, 25, 50, 100] as const

export const TABLE_COPY = {
  defaultSearchPlaceholder: 'Search records…',
  defaultEmptyMessage: 'No matching records found.',
  clearSearch: 'Clear search',
  rowsPerPage: 'Rows per page',
  previousPage: 'Previous page',
  nextPage: 'Next page',
  recordCount: (count: number) => `${count} record${count === 1 ? '' : 's'}`,
  pageIndicator: (current: number, total: number) => `Page ${current} of ${total}`,
  searchPrefix: (title: string) => `Search ${title.toLowerCase()}…`,
  viewTable: 'Table',
  viewCards: 'Cards',
  exportCsv: 'CSV',
  exportExcel: 'Excel',
  exportPdf: 'PDF',
  defaultExportName: 'inventory-export',
} as const
