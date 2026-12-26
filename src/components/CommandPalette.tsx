import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowRight,
  Boxes,
  LayoutGrid,
  Package,
  Search,
  ShieldCheck,
  ShoppingCart,
  SlidersHorizontal,
  Sparkles,
  Table2,
  Truck,
  Warehouse,
  X,
} from 'lucide-react'
import { inventoryApi } from '../services/api'
import { useAiPrompt } from '../hooks/useAiPrompt'
import { useInventoryLookups } from '../hooks/useInventoryLookups'
import { useLanguage } from '../hooks/useLanguage'
import { usePinnedInsight } from '../hooks/usePinnedInsight'
import { useViewMode } from '../hooks/useViewMode'
import { AI_COPY, AI_EXPORT_HEADERS, AI_SUGGESTED_QUESTIONS } from '../constants/ai'
import { API_HEADERS } from '../constants/api'
import { COMMAND_PALETTE_COPY } from '../constants/commandPalette'
import { OPERATION_TITLES } from '../constants/copy'
import { DASHBOARD_COPY } from '../constants/dashboard'
import { REPORTING } from '../constants/reporting'
import { formatOrderCode, RECORD_STATUS } from '../constants/status'
import { TABLE_COPY } from '../constants/table'
import { formatCurrency } from '../helpers/formatters'
import { downloadReport } from '../helpers/reporting'
import { cn } from '../helpers/styles'
import { ReportScope } from './ReportScope'
import { Button } from './ui/button'
import { ExportMenu } from './ui/export-menu'
import { StatusBadge } from './ui/status-badge'

export interface CommandPaletteProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onNavigateTitle: (title: string) => void
  onNavigateHome: () => void
  availableTitles: readonly string[]
}

interface PaletteItem {
  id: string
  group: string
  label: string
  subtitle?: string
  icon: typeof Search
  onSelect: () => void
}

export function CommandPalette({
  open,
  onOpenChange,
  onNavigateTitle,
  onNavigateHome,
  availableTitles,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const [showFilters, setShowFilters] = useState(false)
  const [warehouse, setWarehouse] = useState('')
  const [days, setDays] = useState<number>(REPORTING.defaultHorizon)
  const inputRef = useRef<HTMLInputElement>(null)

  const { t } = useLanguage()
  const { pin } = usePinnedInsight()
  const { viewMode: insightView, setViewMode: setInsightView } = useViewMode('cards')
  const { sites, catalog, suppliers } = useInventoryLookups({ skip: !open })
  const { data: orders = [] } = inventoryApi.usePurchaseOrdersQuery(undefined, { skip: !open })
  const { data: approvals = [] } = inventoryApi.useApprovalsQuery(undefined, { skip: !open })
  const {
    ask,
    clear: clearAi,
    response: aiResponse,
    error: aiError,
    isLoading: isAsking,
  } = useAiPrompt()

  const closePalette = () => {
    setQuery('')
    setActiveIndex(0)
    clearAi()
    onOpenChange(false)
  }

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const isToggleKey =
        (event.ctrlKey || event.metaKey || event.altKey) && event.key.toLowerCase() === 'k'
      if (isToggleKey) {
        event.preventDefault()
        if (open) {
          setQuery('')
          setActiveIndex(0)
          clearAi()
          onOpenChange(false)
        } else {
          onOpenChange(true)
        }
      } else if (event.key === 'Escape' && open) {
        setQuery('')
        setActiveIndex(0)
        clearAi()
        onOpenChange(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [clearAi, onOpenChange, open])

  useEffect(() => {
    if (open) {
      const timer = setTimeout(() => inputRef.current?.focus(), 0)
      return () => clearTimeout(timer)
    }
  }, [open])

  const closeAndRun = (action: () => void) => {
    closePalette()
    action()
  }

  const allItems = useMemo<PaletteItem[]>(() => {
    const items: PaletteItem[] = [
      {
        id: 'page-home',
        group: COMMAND_PALETTE_COPY.groupPages,
        label: DASHBOARD_COPY.dashboardNav,
        icon: Boxes,
        onSelect: () => onNavigateHome(),
      },
      ...availableTitles.map((title) => ({
        id: `page-${title}`,
        group: COMMAND_PALETTE_COPY.groupPages,
        label: title,
        icon: ArrowRight,
        onSelect: () => onNavigateTitle(title),
      })),
      ...catalog.map((product) => ({
        id: `product-${product.id}`,
        group: COMMAND_PALETTE_COPY.groupProducts,
        label: product.name,
        subtitle: `${product.sku} · ${formatCurrency(product.price)}`,
        icon: Package,
        onSelect: () => onNavigateTitle(OPERATION_TITLES.catalog),
      })),
      ...sites.map((site) => ({
        id: `site-${site.id}`,
        group: COMMAND_PALETTE_COPY.groupWarehouses,
        label: site.name,
        subtitle: site.kind,
        icon: Warehouse,
        onSelect: () => onNavigateTitle(OPERATION_TITLES.warehouseDirectory),
      })),
      ...orders.map((order) => ({
        id: `po-${order.id}`,
        group: COMMAND_PALETTE_COPY.groupOrders,
        label: formatOrderCode(order.id),
        subtitle: `${order.status} · ${formatCurrency(order.totalAmount)}`,
        icon: ShoppingCart,
        onSelect: () => onNavigateTitle(OPERATION_TITLES.purchaseOrders),
      })),
      ...suppliers.map((supplier) => ({
        id: `supplier-${supplier.id}`,
        group: COMMAND_PALETTE_COPY.groupSuppliers,
        label: supplier.name,
        subtitle: COMMAND_PALETTE_COPY.leadTimeSubtitle(supplier.leadTimeDays),
        icon: Truck,
        onSelect: () => onNavigateTitle(OPERATION_TITLES.supplierDirectory),
      })),
      ...approvals
        .filter((item) => item.status === RECORD_STATUS.pending)
        .map((item) => ({
          id: `approval-${item.id}`,
          group: COMMAND_PALETTE_COPY.groupApprovals,
          label: item.reason,
          subtitle: item.ruleKind,
          icon: ShieldCheck,
          onSelect: () => onNavigateTitle(OPERATION_TITLES.approvalQueue),
        })),
    ]
    return items
  }, [
    availableTitles,
    catalog,
    sites,
    orders,
    suppliers,
    approvals,
    onNavigateHome,
    onNavigateTitle,
  ])

  const trimmedQuery = query.trim()
  const normalized = trimmedQuery.toLowerCase()

  const filteredItems = useMemo(() => {
    const matches = !normalized
      ? allItems.slice(0, 8)
      : allItems
          .filter(
            (item) =>
              item.label.toLowerCase().includes(normalized) ||
              item.subtitle?.toLowerCase().includes(normalized) ||
              item.group.toLowerCase().includes(normalized),
          )
          .slice(0, 10)
    return matches
  }, [allItems, normalized])

  async function runAskAi(question: string) {
    setQuery(question)
    await ask(question, {
      warehouseId: warehouse || undefined,
      horizonDays: days,
    })
  }

  if (!open) {
    return null
  }

  const showAiRow = trimmedQuery.length >= AI_COPY.minLength
  const totalSelectable = filteredItems.length + (showAiRow ? 1 : 0)

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-foreground/30 px-4 pt-[10vh] backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={t(COMMAND_PALETTE_COPY.dialogLabel)}
      onClick={closePalette}
    >
      <div
        className="flex max-h-[78vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border bg-card shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex shrink-0 items-center gap-2.5 border-b px-4 py-3">
          <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <input
            ref={inputRef}
            value={query}
            placeholder={t(COMMAND_PALETTE_COPY.placeholder)}
            aria-label={t(COMMAND_PALETTE_COPY.placeholder)}
            onChange={(event) => {
              setQuery(event.target.value)
              setActiveIndex(0)
              clearAi()
            }}
            onKeyDown={(event) => {
              if (event.key === 'ArrowDown') {
                event.preventDefault()
                setActiveIndex((prev) => (totalSelectable === 0 ? 0 : (prev + 1) % totalSelectable))
              } else if (event.key === 'ArrowUp') {
                event.preventDefault()
                setActiveIndex((prev) =>
                  totalSelectable === 0 ? 0 : (prev - 1 + totalSelectable) % totalSelectable,
                )
              } else if (event.key === 'Enter') {
                event.preventDefault()
                if (activeIndex < filteredItems.length) {
                  closeAndRun(filteredItems[activeIndex].onSelect)
                } else if (showAiRow) {
                  void runAskAi(trimmedQuery)
                }
              }
            }}
            className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          <Button
            type="button"
            variant={showFilters ? 'secondary' : 'ghost'}
            size="sm"
            aria-expanded={showFilters}
            onClick={() => setShowFilters((current) => !current)}
            className="shrink-0 gap-1.5 text-xs"
          >
            <SlidersHorizontal className="size-3.5" aria-hidden="true" />
            <span>{t(COMMAND_PALETTE_COPY.filtersLabel)}</span>
          </Button>
          <button
            type="button"
            aria-label={t(COMMAND_PALETTE_COPY.closeLabel)}
            onClick={closePalette}
            className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        {showFilters && (
          <div className="shrink-0 border-b bg-muted/20 px-4 py-3">
            <fieldset disabled={isAsking}>
              <ReportScope
                warehouse={warehouse}
                days={days}
                onWarehouse={(value) => {
                  setWarehouse(value)
                  clearAi()
                }}
                onDays={(value) => {
                  setDays(value)
                  clearAi()
                }}
                forecast
              />
            </fieldset>
          </div>
        )}

        <div className="flex-1 space-y-2 overflow-y-auto p-3">
          {!normalized && !aiResponse && (
            <div className="rounded-xl border bg-muted/20 p-3">
              <p className="mb-2 flex items-center gap-1.5 font-medium text-muted-foreground text-xs">
                <Sparkles className="size-3.5 text-primary" aria-hidden="true" />
                <span>{t(COMMAND_PALETTE_COPY.suggestedLabel)}</span>
              </p>
              <div className="flex flex-wrap gap-1.5">
                {AI_SUGGESTED_QUESTIONS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    disabled={isAsking}
                    onClick={() => void runAskAi(prompt)}
                    className="rounded-full border bg-card px-2.5 py-1 text-muted-foreground text-xs transition-colors hover:border-primary/40 hover:bg-primary-soft hover:text-primary"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {showAiRow && (
            <button
              type="button"
              disabled={isAsking}
              onMouseEnter={() => setActiveIndex(filteredItems.length)}
              onClick={() => void runAskAi(trimmedQuery)}
              className={cn(
                'flex w-full items-center justify-between gap-3 rounded-lg border border-primary/20 bg-primary-soft/50 px-3 py-2.5 text-left text-sm transition-colors hover:bg-primary-soft',
                activeIndex === filteredItems.length && 'ring-2 ring-primary/40',
              )}
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <Sparkles className="size-4 shrink-0 text-primary" aria-hidden="true" />
                <span className="truncate font-medium text-primary">
                  {isAsking
                    ? t(COMMAND_PALETTE_COPY.askingAi)
                    : `${t(COMMAND_PALETTE_COPY.askAiPrefix)}: "${trimmedQuery}"`}
                </span>
              </span>
              <span className="shrink-0 text-muted-foreground text-[11px]">
                {t(COMMAND_PALETTE_COPY.aiGroup)}
              </span>
            </button>
          )}

          {aiError && (
            <p
              role="alert"
              className="rounded-lg border border-destructive/30 bg-destructive-soft px-3 py-2 text-destructive text-xs"
            >
              {aiError}
            </p>
          )}

          {aiResponse && (
            <div className="grid gap-3 rounded-xl border bg-muted/20 p-3.5" aria-live="polite">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 font-semibold text-primary text-xs">
                  <Sparkles className="size-3.5" aria-hidden="true" />
                  <span>{t(AI_COPY.answerTitle)}</span>
                </span>
                <StatusBadge variant="muted">
                  {t(AI_COPY.intentLabel)}: {aiResponse.intent} · {t(AI_COPY.sourceLabel)}:{' '}
                  {aiResponse.source}
                </StatusBadge>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => pin(aiResponse)}>
                  {REPORTING.pin}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    downloadReport(JSON.stringify(aiResponse), REPORTING.file, API_HEADERS.json)
                  }
                >
                  {REPORTING.save}
                </Button>
                {aiResponse.insights.length > 0 && (
                  <>
                    <div className="inline-flex rounded-md border bg-muted/40 p-0.5">
                      <button
                        type="button"
                        aria-pressed={insightView === 'cards'}
                        onClick={() => setInsightView('cards')}
                        className={cn(
                          'inline-flex items-center gap-1 rounded px-2 py-1 font-medium text-xs transition-colors',
                          insightView === 'cards'
                            ? 'bg-card text-foreground shadow-xs'
                            : 'text-muted-foreground hover:text-foreground',
                        )}
                      >
                        <LayoutGrid className="size-3.5" aria-hidden="true" />
                        <span>{t(TABLE_COPY.viewCards)}</span>
                      </button>
                      <button
                        type="button"
                        aria-pressed={insightView === 'table'}
                        onClick={() => setInsightView('table')}
                        className={cn(
                          'inline-flex items-center gap-1 rounded px-2 py-1 font-medium text-xs transition-colors',
                          insightView === 'table'
                            ? 'bg-card text-foreground shadow-xs'
                            : 'text-muted-foreground hover:text-foreground',
                        )}
                      >
                        <Table2 className="size-3.5" aria-hidden="true" />
                        <span>{t(TABLE_COPY.viewTable)}</span>
                      </button>
                    </div>
                    <ExportMenu
                      exportTitle={`${AI_COPY.title} - ${aiResponse.intent}`}
                      getData={() => ({
                        headers: AI_EXPORT_HEADERS,
                        rows: aiResponse.insights.map((item) => [
                          item.label,
                          item.value,
                          item.detail,
                        ]),
                      })}
                    />
                  </>
                )}
              </div>

              <p className="text-sm leading-relaxed">{aiResponse.answer}</p>

              {aiResponse.insights.length > 0 && insightView === 'table' ? (
                <div className="overflow-auto rounded-lg border bg-card">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b bg-muted/60 text-muted-foreground">
                      <tr>
                        <th className="px-3 py-2 font-medium">{t(AI_COPY.colMetric)}</th>
                        <th className="px-3 py-2 font-medium">{t(AI_COPY.colValue)}</th>
                        <th className="px-3 py-2 font-medium">{t(AI_COPY.colDetail)}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {aiResponse.insights.map((item) => (
                        <tr key={item.label}>
                          <td className="px-3 py-2 font-medium">{item.label}</td>
                          <td className="px-3 py-2 tabular-nums">{item.value}</td>
                          <td className="px-3 py-2 text-muted-foreground">{item.detail}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                aiResponse.insights.length > 0 && (
                  <div className="grid gap-2 sm:grid-cols-2">
                    {aiResponse.insights.map((insight) => (
                      <div key={insight.label} className="rounded-lg border bg-card px-3 py-2.5">
                        <p className="truncate text-muted-foreground text-xs">{insight.label}</p>
                        <p className="mt-0.5 font-bold text-base">{insight.value}</p>
                        <p className="mt-0.5 text-muted-foreground text-xs">{insight.detail}</p>
                        {insight.backtestErrorUnits != null && (
                          <p className="mt-1.5 font-medium text-xs">
                            {AI_COPY.backtest(insight.backtestErrorUnits)}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )
              )}
            </div>
          )}

          {filteredItems.length === 0 && !showAiRow && (
            <p className="px-3 py-6 text-center text-muted-foreground text-sm">
              {t(COMMAND_PALETTE_COPY.emptyResults)}
            </p>
          )}

          {!aiResponse && filteredItems.length > 0 && (
            <div className="grid gap-0.5">
              {filteredItems.map((item, index) => {
                const Icon = item.icon
                const isActive = index === activeIndex
                return (
                  <button
                    key={item.id}
                    type="button"
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => closeAndRun(item.onSelect)}
                    className={cn(
                      'flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors',
                      isActive
                        ? 'bg-primary-soft text-foreground'
                        : 'text-foreground/85 hover:bg-muted',
                    )}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <Icon
                        className={cn(
                          'size-4 shrink-0',
                          isActive ? 'text-primary' : 'text-muted-foreground',
                        )}
                        aria-hidden="true"
                      />
                      <span className="min-w-0">
                        <span className="block truncate font-medium">{t(item.label)}</span>
                        {item.subtitle && (
                          <span className="block truncate text-muted-foreground text-xs">
                            {item.subtitle}
                          </span>
                        )}
                      </span>
                    </span>
                    <span className="shrink-0 text-muted-foreground text-[11px]">
                      {t(item.group)}
                    </span>
                  </button>
                )
              })}
            </div>
          )}
        </div>

        <div className="shrink-0 border-t bg-muted/30 px-4 py-2 text-muted-foreground text-[11px]">
          {t(COMMAND_PALETTE_COPY.footerHint)}
        </div>
      </div>
    </div>
  )
}
