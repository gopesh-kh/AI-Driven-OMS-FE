export const RECORD_STATUS = {
  draft: 'Draft',
  pending: 'Pending',
  submitted: 'Submitted',
  approved: 'Approved',
  sent: 'Sent',
  partiallyReceived: 'PartiallyReceived',
  received: 'Received',
  rejected: 'Rejected',
} as const

export const SITE_KINDS = {
  location: 'Location',
} as const

export const DISPLAY_TOKENS = {
  emptyPlaceholder: '—',
  purchaseOrderPrefix: '#PO-',
  versionPrefix: 'v',
  itemFallback: 'Item',
} as const

export const formatOrderCode = (id: string) =>
  `${DISPLAY_TOKENS.purchaseOrderPrefix}${id.slice(0, 6).toUpperCase()}`
