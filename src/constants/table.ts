export const TABLE_PAGE_SIZES = [10, 25, 50, 100] as const

export const TABLE_COPY = {
  defaultSearchPlaceholder: 'Search records…',
  defaultEmptyMessage: 'No matching records found.',
  clearSearch: 'Clear search',
  rowsPerPage: 'Rows per page',
  pageUnavailable: 'More pages are unavailable. Refresh and try again.',
  previousPage: 'Previous page',
  nextPage: 'Next page',
  recordCount: (count: number) => `${count} record${count === 1 ? '' : 's'}`,
  pageIndicator: (current: number, total: number) => `Page ${current} of ${total}`,
  searchPrefix: (title: string) => `Search ${title.toLowerCase()}…`,
  viewTable: 'Table',
  viewCards: 'Cards',
  exportLabel: 'Export',
  exportCsv: 'Download CSV',
  exportExcel: 'Download Excel',
  exportPdf: 'Print / Save PDF',
  pdfBlockedWarning: 'Allow pop-ups for this site to print or save as PDF.',
  hindiRecordCount: (count: number) => `${count} रिकॉर्ड`,
  hindiPageIndicator: (current: number, total: number) => `पेज ${current} / ${total}`,
  defaultExportName: 'inventory-export',
} as const
