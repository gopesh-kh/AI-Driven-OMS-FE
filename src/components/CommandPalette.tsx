import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowRight,
  Boxes,
  Package,
  Search,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Truck,
  Warehouse,
  X,
} from 'lucide-react'
import { inventoryApi, type AiAskResponse } from '../services/api'
import { COMMAND_PALETTE_COPY } from '../constants/commandPalette'
import { OPERATION_TITLES } from '../constants/copy'
import { formatOrderCode, RECORD_STATUS } from '../constants/status'
import { formatCurrency } from '../helpers/formatters'
import { cn } from '../helpers/styles'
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
  const [aiResponse, setAiResponse] = useState<AiAskResponse | null>(null)
  const [aiError, setAiError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const { data: sites = [] } = inventoryApi.useSitesQuery(undefined, { skip: !open })
  const { data: catalog = [] } = inventoryApi.useCatalogQuery(undefined, { skip: !open })
  const { data: suppliers = [] } = inventoryApi.useSuppliersQuery(undefined, { skip: !open })
  const { data: orders = [] } = inventoryApi.usePurchaseOrdersQuery(undefined, { skip: !open })
  const { data: approvals = [] } = inventoryApi.useApprovalsQuery(undefined, { skip: !open })
  const [askAi, { isLoading: isAsking }] = inventoryApi.useAskAiMutation()

  const closePalette = () => {
    setQuery('')
    setActiveIndex(0)
    setAiResponse(null)
    setAiError(null)
    onOpenChange(false)
  }

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        if (open) {
          setQuery('')
          setActiveIndex(0)
          setAiResponse(null)
          setAiError(null)
          onOpenChange(false)
        } else {
          onOpenChange(true)
        }
      } else if (event.key === 'Escape' && open) {
        setQuery('')
        setActiveIndex(0)
        setAiResponse(null)
        setAiError(null)
        onOpenChange(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onOpenChange, open])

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
        label: 'Dashboard',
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
        subtitle: `${supplier.leadTimeDays} day lead time`,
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
      ? allItems.slice(0, 12)
      : allItems
          .filter(
            (item) =>
              item.label.toLowerCase().includes(normalized) ||
              item.subtitle?.toLowerCase().includes(normalized) ||
              item.group.toLowerCase().includes(normalized),
          )
          .slice(0, 12)
    return matches
  }, [allItems, normalized])

  async function runAskAi(question: string) {
    const clean = question.trim()
    if (clean.length < 2) return
    setAiError(null)
    setAiResponse(null)
    const result = await askAi({ question: clean })
    if ('error' in result) {
      setAiError(COMMAND_PALETTE_COPY.aiError)
      return
    }
    setAiResponse(result.data)
  }

  if (!open) {
    return null
  }

  const showAiRow = trimmedQuery.length >= 2
  const totalSelectable = filteredItems.length + (showAiRow ? 1 : 0)

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-foreground/30 px-4 pt-[12vh] backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={COMMAND_PALETTE_COPY.dialogLabel}
      onClick={closePalette}
    >
      <div
        className="flex max-h-[70vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border bg-card shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex shrink-0 items-center gap-2.5 border-b px-4 py-3">
          <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <input
            ref={inputRef}
            value={query}
            placeholder={COMMAND_PALETTE_COPY.placeholder}
            aria-label={COMMAND_PALETTE_COPY.placeholder}
            onChange={(event) => {
              setQuery(event.target.value)
              setActiveIndex(0)
              setAiResponse(null)
              setAiError(null)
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
          <button
            type="button"
            aria-label={COMMAND_PALETTE_COPY.closeLabel}
            onClick={closePalette}
            className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          {filteredItems.length === 0 && !showAiRow && (
            <p className="px-3 py-6 text-center text-muted-foreground text-sm">
              {COMMAND_PALETTE_COPY.emptyResults}
            </p>
          )}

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
                    <span className="block truncate font-medium">{item.label}</span>
                    {item.subtitle && (
                      <span className="block truncate text-muted-foreground text-xs">
                        {item.subtitle}
                      </span>
                    )}
                  </span>
                </span>
                <span className="shrink-0 text-muted-foreground text-[11px]">{item.group}</span>
              </button>
            )
          })}

          {showAiRow && (
            <button
              type="button"
              disabled={isAsking}
              onMouseEnter={() => setActiveIndex(filteredItems.length)}
              onClick={() => void runAskAi(trimmedQuery)}
              className={cn(
                'mt-1 flex w-full items-center justify-between gap-3 rounded-lg border border-primary/20 bg-primary-soft/50 px-3 py-2.5 text-left text-sm transition-colors hover:bg-primary-soft',
                activeIndex === filteredItems.length && 'ring-2 ring-primary/40',
              )}
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <Sparkles className="size-4 shrink-0 text-primary" aria-hidden="true" />
                <span className="truncate font-medium text-primary">
                  {isAsking
                    ? COMMAND_PALETTE_COPY.askingAi
                    : `${COMMAND_PALETTE_COPY.askAiPrefix}: "${trimmedQuery}"`}
                </span>
              </span>
              <span className="shrink-0 text-muted-foreground text-[11px]">
                {COMMAND_PALETTE_COPY.aiGroup}
              </span>
            </button>
          )}

          {aiError && (
            <p
              role="alert"
              className="mt-2 rounded-lg border border-destructive/30 bg-destructive-soft px-3 py-2 text-destructive text-xs"
            >
              {aiError}
            </p>
          )}

          {aiResponse && (
            <div className="mt-2 grid gap-2 rounded-xl border bg-muted/30 p-3" aria-live="polite">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 font-semibold text-xs text-primary">
                  <Sparkles className="size-3.5" aria-hidden="true" />
                  <span>{COMMAND_PALETTE_COPY.aiGroup}</span>
                </span>
                <StatusBadge variant="muted">{aiResponse.source}</StatusBadge>
              </div>
              <p className="text-sm leading-relaxed">{aiResponse.answer}</p>
              {aiResponse.insights.length > 0 && (
                <div className="grid gap-1.5 sm:grid-cols-2">
                  {aiResponse.insights.slice(0, 4).map((insight) => (
                    <div key={insight.label} className="rounded-lg border bg-card px-2.5 py-2">
                      <p className="truncate text-muted-foreground text-[11px]">{insight.label}</p>
                      <p className="font-bold text-sm">{insight.value}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="shrink-0 border-t bg-muted/30 px-4 py-2 text-muted-foreground text-[11px]">
          {COMMAND_PALETTE_COPY.footerHint}
        </div>
      </div>
    </div>
  )
}
