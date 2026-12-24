import { useEffect, useState, type FormEvent } from 'react'
import { NavLink, Route, Routes, useNavigate, useParams } from 'react-router-dom'
import {
  Bell,
  Boxes,
  ChevronDown,
  ChevronRight,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Truck,
  Users,
  Warehouse,
  X,
} from 'lucide-react'
import { type Session } from '../services/session'
import { inventoryApi } from '../services/api'
import { toast } from '../services/toast'
import { actions, type Operation } from '../services/operations'
import { COPY, FIELD_NAMES, FIELD_TYPES, formatLabel, OPERATION_TITLES } from '../constants/copy'
import { A11Y_COPY, PAGE_DESCRIPTIONS } from '../constants/accessibility'
import { DASHBOARD_COPY } from '../constants/dashboard'
import { HTTP_METHODS } from '../constants/api'
import { ROLES, type AccessRole } from '../constants/roles'
import { buildTaskPath, ROUTES } from '../constants/routes'
import { VALIDATION_MESSAGES } from '../constants/validation'
import { formatCurrency, formatDateTime } from '../helpers/formatters'
import { validateOperationFields, type FieldErrors } from '../helpers/validation'
import { cn } from '../helpers/styles'
import { DashboardOverview } from './DashboardOverview'
import { ThemeSwitch } from './ThemeSwitch'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { Input } from './ui/input'

const buildSlug = (title: string) => title.toLowerCase().replaceAll(' ', '-')

interface NavGroupConfig {
  id: string
  label: string
  icon: typeof Boxes
  titles: readonly string[]
}

const NAV_GROUPS: readonly NavGroupConfig[] = [
  {
    id: 'inventory',
    label: 'Inventory',
    icon: Boxes,
    titles: [
      OPERATION_TITLES.stockBalances,
      OPERATION_TITLES.stockLedger,
      OPERATION_TITLES.openingStock,
      OPERATION_TITLES.reserveStock,
      OPERATION_TITLES.releaseStock,
      OPERATION_TITLES.transfers,
      OPERATION_TITLES.newTransfer,
      OPERATION_TITLES.cycleCounts,
    ],
  },
  {
    id: 'catalog',
    label: 'Catalog',
    icon: Package,
    titles: [
      OPERATION_TITLES.catalog,
      OPERATION_TITLES.newProduct,
      OPERATION_TITLES.editProduct,
      OPERATION_TITLES.stockLimits,
    ],
  },
  {
    id: 'warehouses',
    label: 'Warehouses',
    icon: Warehouse,
    titles: [
      OPERATION_TITLES.warehouseDirectory,
      OPERATION_TITLES.createSite,
      OPERATION_TITLES.archiveSite,
    ],
  },
  {
    id: 'suppliers',
    label: 'Suppliers',
    icon: Truck,
    titles: [
      OPERATION_TITLES.supplierDirectory,
      OPERATION_TITLES.newSupplier,
      OPERATION_TITLES.editSupplier,
      OPERATION_TITLES.addSupplierPrice,
    ],
  },
  {
    id: 'purchasing',
    label: 'Purchasing',
    icon: ShoppingCart,
    titles: [
      OPERATION_TITLES.purchaseOrders,
      OPERATION_TITLES.newPurchaseOrder,
      OPERATION_TITLES.submitPurchaseOrder,
      OPERATION_TITLES.approvePurchaseOrder,
      OPERATION_TITLES.sendPurchaseOrder,
      OPERATION_TITLES.receivePurchaseOrder,
      OPERATION_TITLES.returnPurchaseOrder,
      OPERATION_TITLES.customers,
      OPERATION_TITLES.newCustomer,
      OPERATION_TITLES.salesOrders,
    ],
  },
  {
    id: 'governance',
    label: 'Rules & Approvals',
    icon: ShieldCheck,
    titles: [
      OPERATION_TITLES.rulesDirectory,
      OPERATION_TITLES.publishRule,
      OPERATION_TITLES.evaluateRule,
      OPERATION_TITLES.approvalQueue,
      OPERATION_TITLES.decideApproval,
      OPERATION_TITLES.auditHistory,
      OPERATION_TITLES.valuationReport,
    ],
  },
  {
    id: 'administration',
    label: 'Administration',
    icon: Users,
    titles: [OPERATION_TITLES.userDirectory, OPERATION_TITLES.changeAccess],
  },
]

function parseFieldValue(rawValue: FormDataEntryValue | null, type: string) {
  if (!rawValue) {
    return null
  }

  if (type === FIELD_TYPES.number) {
    return Number(rawValue)
  }

  if (type === FIELD_TYPES.boolean) {
    return rawValue === COPY.booleanTrue
  }

  return typeof rawValue === 'string' ? rawValue.trim() : rawValue
}

function findGroupIdForSlug(slug: string | undefined): string | null {
  if (!slug) return null
  const group = NAV_GROUPS.find((entry) => entry.titles.some((title) => buildSlug(title) === slug))
  return group?.id ?? null
}

function getStatusPillClasses(status: string) {
  switch (status) {
    case 'Received':
    case 'Approved':
      return 'bg-success-soft text-success border-success/20'
    case 'Sent':
    case 'PartiallyReceived':
      return 'bg-info-soft text-info border-info/20'
    case 'Submitted':
    case 'Pending':
      return 'bg-warning-soft text-warning border-warning/20'
    case 'Rejected':
      return 'bg-destructive-soft text-destructive border-destructive/20'
    default:
      return 'bg-muted text-muted-foreground border-border'
  }
}

export function Workspace({ session, onLogout }: { session: Session; onLogout?: () => void }) {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [expandedGroup, setExpandedGroup] = useState<string | null>(() => {
    const match = window.location.pathname.match(/\/task\/([^/]+)/)
    return findGroupIdForSlug(match?.[1]) ?? 'inventory'
  })

  const { data: approvals = [] } = inventoryApi.useApprovalsQuery()
  const { data: purchaseOrders = [] } = inventoryApi.usePurchaseOrdersQuery()
  const pendingCount = approvals.filter((item) => item.status === 'Pending').length

  const available = actions.filter(
    (action) =>
      session.role === ROLES.administrator || action.roles.includes(session.role as AccessRole),
  )
  const availableByTitle = new Map(available.map((action) => [action.title, action]))
  const normalizedSearch = search.trim().toLowerCase()

  const navigateToTitle = (title: string) => {
    const groupId = findGroupIdForSlug(buildSlug(title))
    if (groupId) {
      setExpandedGroup(groupId)
    }
    setMobileMenuOpen(false)
    navigate(buildTaskPath(buildSlug(title)))
  }

  const handleToggleGroup = (groupId: string) => {
    setExpandedGroup((current) => (current === groupId ? null : groupId))
  }

  const handleSync = () => {
    void inventoryApi.util.invalidateTags([])
    toast.info(DASHBOARD_COPY.syncButton)
  }

  const sidebarContent = (
    <>
      <div className="flex items-center justify-between px-4 py-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <Boxes className="size-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="truncate font-bold text-sm leading-tight">{COPY.brand}</p>
            <p className="truncate text-muted-foreground text-xs">{DASHBOARD_COPY.suiteSubtitle}</p>
          </div>
        </div>
        <button
          type="button"
          aria-label={A11Y_COPY.closeMenu}
          onClick={() => setMobileMenuOpen(false)}
          className="rounded-md p-1 text-muted-foreground hover:bg-muted md:hidden"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>

      <div className="px-3 pb-3">
        <div className="relative">
          <Search
            className="-translate-y-1/2 pointer-events-none absolute top-1/2 left-2.5 size-4 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            value={search}
            aria-label={DASHBOARD_COPY.searchPlaceholder}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={DASHBOARD_COPY.searchPlaceholder}
            className="h-9 bg-card pl-8 text-xs"
          />
        </div>
      </div>

      <nav aria-label={A11Y_COPY.sidebarNav} className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
        <p className="mb-1.5 px-2.5 font-semibold text-[11px] text-muted-foreground tracking-wider">
          {DASHBOARD_COPY.mainSection}
        </p>
        <NavLink
          to={ROUTES.home}
          end
          onClick={() => {
            setExpandedGroup(null)
            setMobileMenuOpen(false)
          }}
          className={({ isActive }) =>
            cn(
              'mb-2 flex items-center gap-2.5 rounded-lg px-2.5 py-2 font-medium text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              isActive
                ? 'border bg-card text-foreground shadow-xs'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground',
            )
          }
        >
          <LayoutDashboard className="size-4 shrink-0" aria-hidden="true" />
          <span>{DASHBOARD_COPY.dashboardNav}</span>
        </NavLink>

        {NAV_GROUPS.map((group) => {
          const groupItems = group.titles
            .map((title) => availableByTitle.get(title))
            .filter((item): item is Operation => Boolean(item))
            .filter(
              (item) =>
                !normalizedSearch ||
                item.title.toLowerCase().includes(normalizedSearch) ||
                group.label.toLowerCase().includes(normalizedSearch),
            )

          if (groupItems.length === 0) return null

          const isOpen = normalizedSearch.length > 0 || expandedGroup === group.id
          const GroupIcon = group.icon
          const groupBadge =
            group.id === 'governance' && pendingCount > 0
              ? pendingCount
              : group.id === 'purchasing' && purchaseOrders.length > 0
                ? purchaseOrders.length
                : null

          return (
            <div key={group.id} className="grid gap-0.5">
              <button
                type="button"
                onClick={() => handleToggleGroup(group.id)}
                aria-expanded={isOpen}
                className={cn(
                  'flex w-full items-center justify-between rounded-lg px-2.5 py-2 font-medium text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  isOpen
                    ? 'bg-primary-soft/70 text-foreground'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <GroupIcon
                    className={cn('size-4 shrink-0', isOpen && 'text-primary')}
                    aria-hidden="true"
                  />
                  <span className="truncate">{group.label}</span>
                </span>
                <span className="flex shrink-0 items-center gap-1.5">
                  {groupBadge !== null && (
                    <span className="inline-flex size-5 items-center justify-center rounded-full bg-destructive font-semibold text-[10px] text-destructive-foreground">
                      {groupBadge}
                    </span>
                  )}
                  {isOpen ? (
                    <ChevronDown className="size-3.5 text-muted-foreground" aria-hidden="true" />
                  ) : (
                    <ChevronRight className="size-3.5 text-muted-foreground" aria-hidden="true" />
                  )}
                </span>
              </button>

              {isOpen && (
                <div className="ml-4 grid gap-0.5 border-border/80 border-l py-1 pl-2.5">
                  {groupItems.map((action) => (
                    <NavLink
                      key={action.title}
                      to={buildTaskPath(buildSlug(action.title))}
                      onClick={() => {
                        setExpandedGroup(group.id)
                        setMobileMenuOpen(false)
                      }}
                      className={({ isActive }) =>
                        cn(
                          'rounded-md px-2.5 py-1.5 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                          isActive
                            ? 'border bg-card font-semibold text-primary shadow-xs'
                            : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                        )
                      }
                    >
                      {action.title}
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </nav>

      {/* User profile footer */}
      <div className="border-t p-3">
        <div className="flex items-center justify-between gap-2 rounded-xl border bg-card p-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <div
              aria-hidden="true"
              className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-soft font-semibold text-primary text-xs"
            >
              {session.role.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate font-semibold text-xs">{session.role}</p>
              <p className="truncate text-[11px] text-muted-foreground">{COPY.brand}</p>
            </div>
          </div>
          {onLogout && (
            <button
              type="button"
              aria-label={DASHBOARD_COPY.signOutLabel}
              onClick={onLogout}
              className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <LogOut className="size-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </>
  )

  return (
    <div className="flex min-h-screen bg-background">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground focus:text-sm"
      >
        {A11Y_COPY.skipToMain}
      </a>

      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r bg-sidebar md:flex">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 flex md:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-foreground/30 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col border-r bg-sidebar shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b bg-card/90 px-4 py-3 backdrop-blur sm:px-5">
          <div className="flex items-center gap-2.5">
            <Button
              variant="outline"
              size="sm"
              className="md:hidden"
              aria-label={A11Y_COPY.mobileMenuToggle}
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu className="size-4" aria-hidden="true" />
            </Button>
            <h1 className="font-semibold text-base tracking-tight">
              <Routes>
                <Route path={ROUTES.home} element={<>{DASHBOARD_COPY.overviewTitle}</>} />
                <Route path={ROUTES.task} element={<TaskHeading available={available} />} />
                <Route path={ROUTES.wildcard} element={<>{DASHBOARD_COPY.overviewTitle}</>} />
              </Routes>
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigateToTitle(OPERATION_TITLES.approvalQueue)}
            >
              <Bell className="size-3.5" aria-hidden="true" />
              <span>{DASHBOARD_COPY.alertsButton}</span>
              {pendingCount > 0 && (
                <span className="ml-0.5 rounded-full bg-destructive px-1.5 font-semibold text-[10px] text-destructive-foreground">
                  {pendingCount}
                </span>
              )}
            </Button>
            <Button variant="outline" size="sm" onClick={handleSync}>
              <RefreshCw className="size-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{DASHBOARD_COPY.syncButton}</span>
            </Button>
            <ThemeSwitch />
            {(session.role === ROLES.administrator ||
              session.role === ROLES.procurementOfficer) && (
              <Button size="sm" onClick={() => navigateToTitle(OPERATION_TITLES.newPurchaseOrder)}>
                <Plus className="size-3.5" aria-hidden="true" />
                <span>{DASHBOARD_COPY.exportButton}</span>
              </Button>
            )}
          </div>
        </header>

        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-5"
        >
          <Routes>
            <Route
              path={ROUTES.home}
              element={<DashboardOverview onNavigate={navigateToTitle} />}
            />
            <Route path={ROUTES.task} element={<Task available={available} />} />
            <Route
              path={ROUTES.wildcard}
              element={<DashboardOverview onNavigate={navigateToTitle} />}
            />
          </Routes>
        </main>
      </div>
    </div>
  )
}

function TaskHeading({ available }: { available: Operation[] }) {
  const { taskId } = useParams()
  const operation = available.find((action) => buildSlug(action.title) === taskId)
  return <>{operation?.title ?? DASHBOARD_COPY.overviewTitle}</>
}

function Task({ available }: { available: Operation[] }) {
  const { taskId } = useParams()
  const operation = available.find((action) => buildSlug(action.title) === taskId)
  return operation ? <OperationForm key={taskId} operation={operation} /> : <p>{COPY.summary}</p>
}

function OperationForm({ operation }: { operation: Operation }) {
  const { data: sites = [] } = inventoryApi.useSitesQuery()
  const { data: catalog = [] } = inventoryApi.useCatalogQuery()
  const { data: suppliers = [] } = inventoryApi.useSuppliersQuery()
  const [execute, { data, error, isLoading, isSuccess }] = inventoryApi.useExecuteMutation()
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [generatedRefs, setGeneratedRefs] = useState<Record<string, string>>({})

  const isAutoFetchQuery =
    operation.method === HTTP_METHODS.get && Object.keys(operation.fields).length === 0

  const siteLabelById = new Map(sites.map((site) => [site.id, site.name]))
  const productLabelById = new Map(
    catalog.map((product) => [product.id, `${product.name} (${product.sku})`]),
  )
  const supplierLabelById = new Map(suppliers.map((supplier) => [supplier.id, supplier.name]))

  useEffect(() => {
    if (isAutoFetchQuery) {
      void execute({ path: operation.path, method: operation.method })
    }
  }, [execute, isAutoFetchQuery, operation.method, operation.path])

  useEffect(() => {
    if (error) {
      const message =
        'data' in error && typeof error.data === 'object' && error.data && 'title' in error.data
          ? String(error.data.title)
          : COPY.failed
      toast.error(message)
    }
  }, [error])

  useEffect(() => {
    if (isSuccess && !isAutoFetchQuery) {
      toast.success(COPY.save)
    }
  }, [isAutoFetchQuery, isSuccess])

  function clearFieldError(key: string) {
    setFieldErrors((previous) => {
      if (!previous[key]) {
        return previous
      }
      const next = { ...previous }
      delete next[key]
      return next
    })
  }

  function handleRun(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const validationErrors = validateOperationFields(operation.fields, form)
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors)
      toast.warning(Object.values(validationErrors)[0])
      return
    }

    setFieldErrors({})
    if (operation.method === HTTP_METHODS.delete && !confirm(COPY.archive)) {
      return
    }

    const fields = Object.fromEntries(
      Object.entries(operation.fields).map(([key, type]) => [
        key,
        parseFieldValue(form.get(key), type),
      ]),
    )
    const { [FIELD_NAMES.id]: recordId, ...body } = fields
    const isBodyless =
      operation.method === HTTP_METHODS.get || operation.method === HTTP_METHODS.delete
    void execute({
      path: operation.path.replace(':id', encodeURIComponent(String(recordId ?? ''))),
      method: operation.method,
      body: isBodyless ? undefined : body,
    })
  }

  function renderCellValue(column: string, value: unknown) {
    if (value === null || value === undefined) {
      return <span className="text-muted-foreground">—</span>
    }

    if (typeof value === 'boolean') {
      return (
        <span
          className={cn(
            'inline-flex rounded-md border px-2 py-0.5 font-medium text-xs',
            value
              ? 'border-success/20 bg-success-soft text-success'
              : 'border-border bg-muted text-muted-foreground',
          )}
        >
          {value ? A11Y_COPY.yesLabel : A11Y_COPY.noLabel}
        </span>
      )
    }

    if (typeof value === 'string') {
      if (column === 'status') {
        return (
          <span
            className={cn(
              'inline-flex rounded-md border px-2 py-0.5 font-medium text-xs',
              getStatusPillClasses(value),
            )}
          >
            {value}
          </span>
        )
      }

      if (column === 'siteId' || column === 'warehouseId' || column === 'parentId') {
        const name = siteLabelById.get(value)
        if (name) {
          return (
            <span title={value} className="font-medium">
              {name}
            </span>
          )
        }
      }

      if (column === 'productId') {
        const name = productLabelById.get(value)
        if (name) {
          return (
            <span title={value} className="font-medium">
              {name}
            </span>
          )
        }
      }

      if (column === 'supplierId') {
        const name = supplierLabelById.get(value)
        if (name) {
          return (
            <span title={value} className="font-medium">
              {name}
            </span>
          )
        }
      }

      if (column.endsWith('At') && /^\d{4}-\d{2}-\d{2}T/.test(value)) {
        return <span className="text-muted-foreground">{formatDateTime(value)}</span>
      }
    }

    if (
      typeof value === 'number' &&
      (column === 'price' || column === 'unitPrice' || column === 'totalAmount')
    ) {
      return <span className="font-medium tabular-nums">{formatCurrency(value)}</span>
    }

    if (typeof value === 'object') {
      return JSON.stringify(value)
    }

    return String(value)
  }

  return (
    <Card className="min-w-0">
      <CardHeader className="flex flex-row items-start justify-between gap-4 border-b">
        <div className="space-y-1">
          <CardTitle>{operation.title}</CardTitle>
          <CardDescription>
            {PAGE_DESCRIPTIONS[operation.title] ?? A11Y_COPY.noDescription}
          </CardDescription>
        </div>
        {isAutoFetchQuery && (
          <Button
            variant="outline"
            size="sm"
            disabled={isLoading}
            onClick={() => void execute({ path: operation.path, method: operation.method })}
          >
            <RefreshCw className={cn('size-3.5', isLoading && 'animate-spin')} aria-hidden="true" />
            <span>{DASHBOARD_COPY.syncButton}</span>
          </Button>
        )}
      </CardHeader>
      <CardContent className="grid gap-5 pt-5">
        {!isAutoFetchQuery && (
          <form noValidate onSubmit={handleRun} className="grid gap-4 sm:grid-cols-2">
            {Object.entries(operation.fields).map(([key, type]) => {
              const isReferenceField =
                key === FIELD_NAMES.reference || key === FIELD_NAMES.referenceId
              const choices =
                type === FIELD_TYPES.site
                  ? sites.map((site) => [site.id, `${site.kind} · ${site.name}`])
                  : key === FIELD_NAMES.productId && catalog.length > 0
                    ? catalog.map((product) => [product.id, `${product.name} (${product.sku})`])
                    : key === FIELD_NAMES.supplierId && suppliers.length > 0
                      ? suppliers.map((supplier) => [supplier.id, supplier.name])
                      : type === FIELD_TYPES.boolean
                        ? [
                            [COPY.booleanTrue, A11Y_COPY.yesLabel],
                            [COPY.booleanFalse, A11Y_COPY.noLabel],
                          ]
                        : type.includes('|')
                          ? type.split('|').map((option) => [option, option])
                          : null

              return (
                <label key={key}>
                  <span>{formatLabel(key)}</span>
                  {choices ? (
                    <select
                      name={key}
                      aria-invalid={Boolean(fieldErrors[key])}
                      onChange={() => clearFieldError(key)}
                    >
                      <option value="">{COPY.none}</option>
                      {choices.map(([value, text]) => (
                        <option key={value} value={value}>
                          {text}
                        </option>
                      ))}
                    </select>
                  ) : isReferenceField ? (
                    <div className="flex gap-2">
                      <Input
                        name={key}
                        type="text"
                        value={generatedRefs[key] ?? ''}
                        aria-invalid={Boolean(fieldErrors[key])}
                        onChange={(event) => {
                          setGeneratedRefs((prev) => ({ ...prev, [key]: event.target.value }))
                          clearFieldError(key)
                        }}
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="shrink-0"
                        onClick={() => {
                          setGeneratedRefs((prev) => ({ ...prev, [key]: crypto.randomUUID() }))
                          clearFieldError(key)
                        }}
                      >
                        <Sparkles className="size-3.5" aria-hidden="true" />
                        <span>{A11Y_COPY.generateReference}</span>
                      </Button>
                    </div>
                  ) : (
                    <Input
                      name={key}
                      type={type === FIELD_TYPES.number ? 'number' : 'text'}
                      step="any"
                      aria-invalid={Boolean(fieldErrors[key])}
                      onChange={() => clearFieldError(key)}
                    />
                  )}
                  {fieldErrors[key] && (
                    <span className="font-normal text-destructive text-xs">{fieldErrors[key]}</span>
                  )}
                </label>
              )
            })}
            <Button className="self-end sm:w-fit" disabled={isLoading}>
              {isLoading ? COPY.loading : operation.title}
            </Button>
          </form>
        )}

        {Object.keys(fieldErrors).length > 0 && (
          <p role="alert" className="text-destructive text-sm">
            {VALIDATION_MESSAGES.fixHighlightedFields}
          </p>
        )}

        {isLoading && isAutoFetchQuery && (
          <p role="status" aria-live="polite" className="text-muted-foreground text-sm">
            {COPY.loading}
          </p>
        )}

        {error && (
          <p role="alert" className="text-destructive text-sm">
            {'data' in error &&
            typeof error.data === 'object' &&
            error.data &&
            'title' in error.data
              ? String(error.data.title)
              : COPY.failed}
          </p>
        )}

        {isSuccess && (
          <section aria-live="polite" className="overflow-x-auto rounded-lg border">
            {data == null ? (
              <p className="p-4 text-sm">{COPY.save}</p>
            ) : Array.isArray(data) && data.length === 0 ? (
              <p className="p-6 text-center text-muted-foreground text-sm">{COPY.empty}</p>
            ) : Array.isArray(data) ? (
              <table className="w-full text-left text-sm">
                <thead className="border-b bg-muted/60 text-muted-foreground text-xs">
                  <tr>
                    {Object.keys(data[0] ?? {}).map((col) => (
                      <th
                        key={col}
                        scope="col"
                        className="whitespace-nowrap px-4 py-2.5 font-medium"
                      >
                        {formatLabel(col)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {data.map((row, index) => (
                    <tr key={row.id ?? index} className="hover:bg-muted/40">
                      {Object.entries(row).map(([column, value]) => (
                        <td key={column} className="whitespace-nowrap px-4 py-2.5">
                          {renderCellValue(column, value)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <dl className="grid gap-2 bg-muted/40 p-4 text-sm">
                {Object.entries(data).map(([name, value]) => (
                  <div className="grid gap-1 sm:grid-cols-[10rem_1fr]" key={name}>
                    <dt className="text-muted-foreground">{formatLabel(name)}</dt>
                    <dd className="break-all">{renderCellValue(name, value)}</dd>
                  </div>
                ))}
              </dl>
            )}
          </section>
        )}
      </CardContent>
    </Card>
  )
}
