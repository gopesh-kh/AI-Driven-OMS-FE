export const AI_COPY = {
  minLength: 2,
  maxLength: 400,
  longQuestionWarning: 'Enter at most 400 characters.',
  backtest: (units: number) =>
    `28-day backtest · absolute error: ${units.toLocaleString(undefined, { maximumFractionDigits: 2 })} units`,
  title: 'AI Assistant',
  description:
    'Ask read-only questions about stock, valuation, approvals, purchase orders, and demand forecasts.',
  engineBadge: 'Local rule engine (free)',
  inputLabel: 'Ask the AI inventory assistant',
  inputPlaceholder: 'Ask e.g. Show stock valuation or pending approvals...',
  askButton: 'Ask',
  thinkingButton: 'Thinking…',
  modelSummary: 'AI summary',
  sourceData: 'Inventory data',
  noData: 'No matching inventory records.',
  colBacktest: 'Backtest',
  answerTitle: 'Answer',
  intentLabel: 'Intent',
  sourceLabel: 'Source',
  shortQuestionWarning: 'Enter a short question about your inventory.',
  requestError: 'Unable to reach the AI assistant right now.',
  openBubbleLabel: 'Open AI Assistant',
  closeBubbleLabel: 'Close AI Assistant',
  colMetric: 'Metric',
  colValue: 'Value',
  colDetail: 'Detail',
} as const

export const AI_EXPORT_HEADERS = [AI_COPY.colMetric, AI_COPY.colValue, AI_COPY.colDetail] as const

export const AI_SUGGESTED_QUESTIONS = [
  'Show low stock at my warehouse',
  'Show the top ten quarterly sellers',
  'Show stock valuation and top stocked products',
  'Which approvals are pending right now?',
  'Give me a demand forecast summary',
  'How many open purchase orders do we have?',
] as const
