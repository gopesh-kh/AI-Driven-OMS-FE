import { useEffect, useState, type FormEvent } from 'react'
import { NavLink, Route, Routes, useNavigate, useParams } from 'react-router-dom'
import {
  Bell,
  Boxes,
  Check,
  ChevronDown,
  ChevronRight,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Plus,
  Search,
  Send,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Truck,
  Users,
  Warehouse,
  X,
} from 'lucide-react'
import { type Session } from '../services/session'
import { inventoryApi, type ApprovalRow, type PurchaseOrderRow } from '../services/api'
import { toast } from '../services/toast'
import { actions, type Operation } from '../services/operations'
import { COPY, FIELD_NAMES, FIELD_TYPES, formatLabel, OPERATION_TITLES } from '../constants/copy'
import { A11Y_COPY, PAGE_DESCRIPTIONS } from '../constants/accessibility'
import { DASHBOARD_COPY } from '../constants/dashboard'
import { API_PATHS, HTTP_METHODS } from '../constants/api'
import { ROLES, type AccessRole } from '../constants/roles'
import { buildTaskPath, ROUTES } from '../constants/routes'
import { DISPLAY_TOKENS, formatOrderCode, RECORD_STATUS } from '../constants/status'
import { TABLE_COPY } from '../constants/table'
import { VALIDATION_MESSAGES } from '../constants/validation'
import {
  CURRENCY_COLUMNS,
  FRIENDLY_FIELD_LABELS,
  getColumnLabel,
  HIDDEN_AUDIT_COLUMNS,
  HIDDEN_AUDIT_HISTORY_COLUMNS,
  NAV_GROUP_LABELS,
  SITE_LOOKUP_COLUMNS,
  WORKSPACE_COPY,
} from '../constants/workspace'
import { formatCurrency, formatDateTime } from '../helpers/formatters'
import { validateOperationFields, type FieldErrors } from '../helpers/validation'
import { cn } from '../helpers/styles'
import { DashboardOverview } from './DashboardOverview'
import { AiAssistant } from './AiAssistant'
import { BrandLogo } from './BrandLogo'
import { RefreshButton } from './RefreshButton'
import { ThemeSwitch } from './ThemeSwitch'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { DataTable, type DataTableColumnDef } from './ui/data-table'
import { EmptyState } from './ui/empty-state'
import { FieldError } from './ui/field-error'
import { getStatusVariant, StatusBadge } from './ui/status-badge'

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
    label: NAV_GROUP_LABELS.inventory,
    icon: Boxes,
    titles: [
      OPERATION_TITLES.stockBalances,
      OPERATION_TITLES.stockLedger,
      OPERATION_TITLES.openingStock,
    ],
  },
  {
    id: 'catalog',
    label: NAV_GROUP_LABELS.catalog,
    icon: Package,
    titles: [OPERATION_TITLES.catalog, OPERATION_TITLES.newProduct],
  },
  {
    id: 'warehouses',
    label: NAV_GROUP_LABELS.warehouses,
    icon: Warehouse,
    titles: [
      OPERATION_TITLES.warehouseDirectory,
      OPERATION_TITLES.createSite,
      OPERATION_TITLES.archiveSite,
    ],
  },
  {
    id: 'suppliers',
    label: NAV_GROUP_LABELS.suppliers,
    icon: Truck,
    titles: [OPERATION_TITLES.supplierDirectory, OPERATION_TITLES.newSupplier],
  },
  {
    id: 'purchasing',
    label: NAV_GROUP_LABELS.purchasing,
    icon: ShoppingCart,
    titles: [OPERATION_TITLES.purchaseOrders, OPERATION_TITLES.newPurchaseOrder],
  },
  {
    id: 'governance',
    label: NAV_GROUP_LABELS.governance,
    icon: ShieldCheck,
    titles: [
      OPERATION_TITLES.approvalQueue,
      OPERATION_TITLES.valuationReport,
      OPERATION_TITLES.auditHistory,
    ],
  },
  {
    id: 'administration',
    label: NAV_GROUP_LABELS.administration,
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

const isVisibleColumn = (column: string, operationTitle?: string) => {
  if (HIDDEN_AUDIT_COLUMNS.has(column)) {
    return false
  }
  if (
    operationTitle === OPERATION_TITLES.auditHistory &&
    HIDDEN_AUDIT_HISTORY_COLUMNS.has(column)
  ) {
    return false
  }
  return true
}

function findGroupIdForSlug(slug: string | undefined): string | null {
  if (!slug) return null
  const group = NAV_GROUPS.find((entry) => entry.titles.some((title) => buildSlug(title) === slug))
  return group?.id ?? null
}

function getFriendlyFieldLabel(operationTitle: string, key: string): string {
  if (key === FIELD_NAMES.parentId) return FRIENDLY_FIELD_LABELS.parentId
  if (key === FIELD_NAMES.productId) return FRIENDLY_FIELD_LABELS.productId
  if (key === FIELD_NAMES.supplierId) return FRIENDLY_FIELD_LABELS.supplierId
  if (key === FIELD_NAMES.siteId) return FRIENDLY_FIELD_LABELS.siteId
  if (key === FIELD_NAMES.warehouseId) return FRIENDLY_FIELD_LABELS.warehouseId
  if (key === FIELD_NAMES.sourceSiteId) return FRIENDLY_FIELD_LABELS.sourceSiteId
  if (key === FIELD_NAMES.destinationSiteId) return FRIENDLY_FIELD_LABELS.destinationSiteId
  if (key === FIELD_NAMES.reference || key === FIELD_NAMES.referenceId) {
    return FRIENDLY_FIELD_LABELS.reference
  }
  if (key === FIELD_NAMES.id) {
    if (operationTitle === OPERATION_TITLES.archiveSite) return FRIENDLY_FIELD_LABELS.archiveSiteId
    if (operationTitle === OPERATION_TITLES.changeAccess) {
      return FRIENDLY_FIELD_LABELS.changeAccessId
    }
    if (operationTitle === OPERATION_TITLES.editProduct) return FRIENDLY_FIELD_LABELS.editProductId
    if (
      operationTitle === OPERATION_TITLES.editSupplier ||
      operationTitle === OPERATION_TITLES.addSupplierPrice
    ) {
      return FRIENDLY_FIELD_LABELS.supplierTargetId
    }
    if (operationTitle === OPERATION_TITLES.decideApproval) {
      return FRIENDLY_FIELD_LABELS.decideApprovalId
    }
    if (
      operationTitle === OPERATION_TITLES.submitPurchaseOrder ||
      operationTitle === OPERATION_TITLES.approvePurchaseOrder ||
      operationTitle === OPERATION_TITLES.sendPurchaseOrder ||
      operationTitle === OPERATION_TITLES.receivePurchaseOrder ||
      operationTitle === OPERATION_TITLES.returnPurchaseOrder
    ) {
      return FRIENDLY_FIELD_LABELS.purchaseOrderId
    }
  }
  return formatLabel(key)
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
  const pendingCount = approvals.filter((item) => item.status === RECORD_STATUS.pending).length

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
        <BrandLogo />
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
              'flex items-center gap-2.5 rounded-lg px-2.5 py-2 font-medium text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              isActive
                ? 'border bg-card text-foreground shadow-xs'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground',
            )
          }
        >
          <LayoutDashboard className="size-4 shrink-0" aria-hidden="true" />
          <span>{DASHBOARD_COPY.dashboardNav}</span>
        </NavLink>

        <NavLink
          to={ROUTES.assistant}
          onClick={() => {
            setExpandedGroup(null)
            setMobileMenuOpen(false)
          }}
          className={({ isActive }) =>
            cn(
              'mb-2 flex items-center gap-2.5 rounded-lg px-2.5 py-2 font-medium text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              isActive
                ? 'border bg-primary-soft text-primary shadow-xs'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground',
            )
          }
        >
          <Sparkles className="size-4 shrink-0" aria-hidden="true" />
          <span>{OPERATION_TITLES.aiAssistant}</span>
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
                <Route path={ROUTES.assistant} element={<>{OPERATION_TITLES.aiAssistant}</>} />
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
            <RefreshButton onClick={handleSync} hideLabelOnMobile />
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
            <Route path={ROUTES.assistant} element={<AiAssistant />} />
            <Route path={ROUTES.task} element={<Task available={available} session={session} />} />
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

function Task({ available, session }: { available: Operation[]; session: Session }) {
  const { taskId } = useParams()
  const operation = available.find((action) => buildSlug(action.title) === taskId)
  if (!operation) return <p>{COPY.summary}</p>
  if (operation.title === OPERATION_TITLES.approvalQueue) {
    return <ApprovalQueueView isAdmin={session.role === ROLES.administrator} />
  }
  if (operation.title === OPERATION_TITLES.purchaseOrders) {
    return <PurchaseOrdersView session={session} />
  }
  return <OperationForm key={taskId} operation={operation} session={session} />
}

function ApprovalQueueView({ isAdmin }: { isAdmin: boolean }) {
  const { data: approvals = [], isLoading, refetch } = inventoryApi.useApprovalsQuery()
  const [execute, { isLoading: isActing }] = inventoryApi.useExecuteMutation()

  async function decide(item: ApprovalRow, approve: boolean) {
    const result = await execute({
      path: API_PATHS.rulesDecide.replace(':id', encodeURIComponent(item.id)),
      method: HTTP_METHODS.post,
      body: {
        approve,
        reason: approve
          ? WORKSPACE_COPY.approvedFromQueueReason
          : WORKSPACE_COPY.rejectedFromQueueReason,
        expectedRuleVersion: item.ruleVersion,
      },
    })
    if ('error' in result) {
      toast.error(COPY.failed)
    } else {
      toast.success(
        approve ? WORKSPACE_COPY.requestApprovedToast : WORKSPACE_COPY.requestRejectedToast,
      )
      void refetch()
    }
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-4 border-b">
        <div className="space-y-1">
          <CardTitle>{OPERATION_TITLES.approvalQueue}</CardTitle>
          <CardDescription>{PAGE_DESCRIPTIONS[OPERATION_TITLES.approvalQueue]}</CardDescription>
        </div>
        <RefreshButton onClick={() => void refetch()} loading={isLoading} />
      </CardHeader>
      <CardContent className="pt-5">
        {approvals.length === 0 ? (
          <EmptyState message={COPY.empty} />
        ) : (
          <div className="grid gap-3">
            {approvals.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-4 rounded-xl border bg-muted/20 p-4 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-sm">{formatLabel(item.ruleKind)}</span>
                    <StatusBadge variant="muted">
                      {DISPLAY_TOKENS.versionPrefix}
                      {item.ruleVersion}
                    </StatusBadge>
                    <StatusBadge variant={getStatusVariant(item.status)}>{item.status}</StatusBadge>
                  </div>
                  <p className="text-muted-foreground text-sm">{item.reason}</p>
                </div>
                {isAdmin && item.status === RECORD_STATUS.pending && (
                  <div className="flex shrink-0 items-center gap-2">
                    <Button size="sm" disabled={isActing} onClick={() => void decide(item, true)}>
                      <Check className="size-3.5" />
                      <span>{WORKSPACE_COPY.approveAction}</span>
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={isActing}
                      onClick={() => void decide(item, false)}
                    >
                      <X className="size-3.5" />
                      <span>{WORKSPACE_COPY.rejectAction}</span>
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function PurchaseOrdersView({ session }: { session: Session }) {
  const { data: orders = [], isLoading, refetch } = inventoryApi.usePurchaseOrdersQuery()
  const { data: sites = [] } = inventoryApi.useSitesQuery()
  const { data: catalog = [] } = inventoryApi.useCatalogQuery()
  const { data: suppliers = [] } = inventoryApi.useSuppliersQuery()
  const [execute, { isLoading: isActing }] = inventoryApi.useExecuteMutation()

  const siteById = new Map(sites.map((s) => [s.id, s.name]))
  const productById = new Map(catalog.map((p) => [p.id, `${p.name} (${p.sku})`]))
  const supplierById = new Map(suppliers.map((s) => [s.id, s.name]))

  const isAdmin = session.role === ROLES.administrator
  const isBuyer = session.role === ROLES.procurementOfficer

  async function runAction(pathTemplate: string, orderId: string, label: string) {
    const result = await execute({
      path: pathTemplate.replace(':id', encodeURIComponent(orderId)),
      method: HTTP_METHODS.post,
    })
    if ('error' in result) {
      toast.error(COPY.failed)
    } else {
      toast.success(label)
      void refetch()
    }
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-4 border-b">
        <div className="space-y-1">
          <CardTitle>{OPERATION_TITLES.purchaseOrders}</CardTitle>
          <CardDescription>{PAGE_DESCRIPTIONS[OPERATION_TITLES.purchaseOrders]}</CardDescription>
        </div>
        <RefreshButton onClick={() => void refetch()} loading={isLoading} />
      </CardHeader>
      <CardContent className="pt-5">
        {orders.length === 0 ? (
          <EmptyState message={COPY.empty} />
        ) : (
          <DataTable
            data={orders as unknown as Record<string, unknown>[]}
            searchPlaceholder={WORKSPACE_COPY.searchPurchaseOrders}
            emptyMessage={COPY.empty}
            columns={
              [
                {
                  accessorKey: 'id',
                  header: WORKSPACE_COPY.colOrder,
                  cell: ({ row }) => (
                    <span className="font-medium text-primary">
                      {formatOrderCode(String(row.original.id))}
                    </span>
                  ),
                },
                {
                  id: 'supplier',
                  accessorFn: (row) =>
                    supplierById.get(String(row.supplierId)) ?? DISPLAY_TOKENS.emptyPlaceholder,
                  header: WORKSPACE_COPY.colSupplier,
                },
                {
                  id: 'product',
                  accessorFn: (row) =>
                    productById.get(String(row.productId)) ?? DISPLAY_TOKENS.emptyPlaceholder,
                  header: WORKSPACE_COPY.colProduct,
                },
                {
                  id: 'location',
                  accessorFn: (row) =>
                    siteById.get(String(row.siteId)) ?? DISPLAY_TOKENS.emptyPlaceholder,
                  header: WORKSPACE_COPY.colLocation,
                },
                {
                  id: 'quantity',
                  accessorFn: (row) => `${row.receivedQuantity} / ${row.orderedQuantity}`,
                  header: WORKSPACE_COPY.colQtyRatio,
                },
                {
                  accessorKey: 'totalAmount',
                  header: WORKSPACE_COPY.colTotal,
                  cell: ({ row }) => (
                    <span className="font-semibold tabular-nums">
                      {formatCurrency(Number(row.original.totalAmount))}
                    </span>
                  ),
                },
                {
                  accessorKey: 'status',
                  header: WORKSPACE_COPY.colStatus,
                  cell: ({ row }) => {
                    const status = String(row.original.status)
                    return <StatusBadge variant={getStatusVariant(status)}>{status}</StatusBadge>
                  },
                },
                {
                  id: 'actions',
                  header: WORKSPACE_COPY.colActions,
                  enableSorting: false,
                  cell: ({ row }) => {
                    const order = row.original as unknown as PurchaseOrderRow
                    return (
                      <div className="flex items-center gap-1.5">
                        {order.status === RECORD_STATUS.draft && (isAdmin || isBuyer) && (
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={isActing}
                            onClick={() =>
                              void runAction(
                                API_PATHS.purchaseOrderSubmit,
                                order.id,
                                WORKSPACE_COPY.orderSubmittedToast,
                              )
                            }
                          >
                            <Send className="size-3" />
                            <span>{WORKSPACE_COPY.submitAction}</span>
                          </Button>
                        )}
                        {order.status === RECORD_STATUS.submitted && isAdmin && (
                          <Button
                            size="sm"
                            disabled={isActing}
                            onClick={() =>
                              void runAction(
                                API_PATHS.purchaseOrderApprove,
                                order.id,
                                WORKSPACE_COPY.orderApprovedToast,
                              )
                            }
                          >
                            <Check className="size-3" />
                            <span>{WORKSPACE_COPY.approveAction}</span>
                          </Button>
                        )}
                        {order.status === RECORD_STATUS.approved && (isAdmin || isBuyer) && (
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={isActing}
                            onClick={() =>
                              void runAction(
                                API_PATHS.purchaseOrderSend,
                                order.id,
                                WORKSPACE_COPY.orderSentToast,
                              )
                            }
                          >
                            <Send className="size-3" />
                            <span>{WORKSPACE_COPY.sendAction}</span>
                          </Button>
                        )}
                      </div>
                    )
                  },
                },
              ] satisfies DataTableColumnDef<Record<string, unknown>>[]
            }
          />
        )}
      </CardContent>
    </Card>
  )
}

function OperationForm({ operation, session }: { operation: Operation; session: Session }) {
  const { data: sites = [] } = inventoryApi.useSitesQuery()
  const { data: catalog = [] } = inventoryApi.useCatalogQuery()
  const { data: suppliers = [] } = inventoryApi.useSuppliersQuery()
  const { data: purchaseOrders = [] } = inventoryApi.usePurchaseOrdersQuery()
  const { data: approvals = [] } = inventoryApi.useApprovalsQuery()
  const { data: users = [] } = inventoryApi.useUsersQuery(undefined, {
    skip: session.role !== ROLES.administrator,
  })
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

  function getChoices(key: string, type: string): Array<[string, string]> | null {
    if (type === FIELD_TYPES.site) {
      return sites.map((site) => [site.id, `${site.kind} · ${site.name}`])
    }
    if (key === FIELD_NAMES.productId && catalog.length > 0) {
      return catalog.map((product) => [product.id, `${product.name} (${product.sku})`])
    }
    if (key === FIELD_NAMES.supplierId && suppliers.length > 0) {
      return suppliers.map((supplier) => [supplier.id, supplier.name])
    }
    if (key === FIELD_NAMES.id) {
      if (operation.title === OPERATION_TITLES.changeAccess && users.length > 0) {
        return users.map((user) => [user.id, `${user.userName} (${user.email} · ${user.role})`])
      }
      if (operation.title === OPERATION_TITLES.editProduct && catalog.length > 0) {
        return catalog.map((product) => [product.id, `${product.name} (${product.sku})`])
      }
      if (
        (operation.title === OPERATION_TITLES.editSupplier ||
          operation.title === OPERATION_TITLES.addSupplierPrice) &&
        suppliers.length > 0
      ) {
        return suppliers.map((supplier) => [supplier.id, supplier.name])
      }
      if (operation.title === OPERATION_TITLES.decideApproval && approvals.length > 0) {
        return approvals
          .filter((item) => item.status === RECORD_STATUS.pending)
          .map((item) => [
            item.id,
            `${formatLabel(item.ruleKind)} ${DISPLAY_TOKENS.versionPrefix}${item.ruleVersion} · ${item.value} vs ${item.threshold}`,
          ])
      }
      if (
        (operation.title === OPERATION_TITLES.submitPurchaseOrder ||
          operation.title === OPERATION_TITLES.approvePurchaseOrder ||
          operation.title === OPERATION_TITLES.sendPurchaseOrder ||
          operation.title === OPERATION_TITLES.receivePurchaseOrder ||
          operation.title === OPERATION_TITLES.returnPurchaseOrder) &&
        purchaseOrders.length > 0
      ) {
        return purchaseOrders.map((order) => [
          order.id,
          `${formatOrderCode(order.id)} · ${productLabelById.get(order.productId) ?? DISPLAY_TOKENS.itemFallback} · ${order.receivedQuantity}/${order.orderedQuantity} · ${order.status}`,
        ])
      }
    }
    if (type === FIELD_TYPES.boolean) {
      return [
        [COPY.booleanTrue, A11Y_COPY.yesLabel],
        [COPY.booleanFalse, A11Y_COPY.noLabel],
      ]
    }
    if (type.includes('|')) {
      return type.split('|').map((option) => [option, option])
    }
    return null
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

  function resolveDisplayText(column: string, value: unknown): string {
    if (value === null || value === undefined) {
      return ''
    }
    if (typeof value === 'boolean') {
      return value ? A11Y_COPY.yesLabel : A11Y_COPY.noLabel
    }
    if (typeof value === 'string') {
      if (SITE_LOOKUP_COLUMNS.has(column)) {
        return siteLabelById.get(value) ?? value
      }
      if (column === FIELD_NAMES.productId) {
        return productLabelById.get(value) ?? value
      }
      if (column === FIELD_NAMES.supplierId) {
        return supplierLabelById.get(value) ?? value
      }
      return value
    }
    if (typeof value === 'object') {
      return JSON.stringify(value)
    }
    return String(value)
  }

  function renderCellValue(column: string, value: unknown) {
    if (value === null || value === undefined) {
      return <span className="text-muted-foreground">{DISPLAY_TOKENS.emptyPlaceholder}</span>
    }

    if (typeof value === 'boolean') {
      return (
        <StatusBadge variant={value ? 'success' : 'muted'}>
          {value ? A11Y_COPY.yesLabel : A11Y_COPY.noLabel}
        </StatusBadge>
      )
    }

    if (typeof value === 'string') {
      if (column === 'status') {
        return <StatusBadge variant={getStatusVariant(value)}>{value}</StatusBadge>
      }

      if (SITE_LOOKUP_COLUMNS.has(column)) {
        const name = siteLabelById.get(value)
        if (name) {
          return (
            <span title={value} className="font-medium">
              {name}
            </span>
          )
        }
      }

      if (column === FIELD_NAMES.productId) {
        const name = productLabelById.get(value)
        if (name) {
          return (
            <span title={value} className="font-medium">
              {name}
            </span>
          )
        }
      }

      if (column === FIELD_NAMES.supplierId) {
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

    if (typeof value === 'number' && CURRENCY_COLUMNS.has(column)) {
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
          <RefreshButton
            loading={isLoading}
            onClick={() => void execute({ path: operation.path, method: operation.method })}
          />
        )}
      </CardHeader>
      <CardContent className="grid gap-5 pt-5">
        {!isAutoFetchQuery && (
          <form noValidate onSubmit={handleRun} className="grid gap-4 sm:grid-cols-2">
            {Object.entries(operation.fields).map(([key, type]) => {
              const isReferenceField =
                key === FIELD_NAMES.reference || key === FIELD_NAMES.referenceId
              const choices = getChoices(key, type)

              return (
                <label key={key}>
                  <span>{getFriendlyFieldLabel(operation.title, key)}</span>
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
                  <FieldError message={fieldErrors[key]} />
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
          <section aria-live="polite">
            {data == null ? (
              <p className="rounded-lg border p-4 text-sm">{COPY.save}</p>
            ) : Array.isArray(data) && data.length === 0 ? (
              <EmptyState message={COPY.empty} bordered />
            ) : Array.isArray(data) ? (
              <DataTable
                data={data as Record<string, unknown>[]}
                searchPlaceholder={TABLE_COPY.searchPrefix(operation.title)}
                emptyMessage={COPY.empty}
                columns={Object.keys((data[0] as Record<string, unknown>) ?? {})
                  .filter((col) => isVisibleColumn(col, operation.title))
                  .map((col): DataTableColumnDef<Record<string, unknown>> => ({
                    id: col,
                    accessorFn: (row) => resolveDisplayText(col, row[col]),
                    header: getColumnLabel(col, formatLabel),
                    cell: ({ row }) => renderCellValue(col, row.original[col]),
                  }))}
              />
            ) : (
              <dl className="grid gap-2 rounded-lg border bg-muted/40 p-4 text-sm">
                {Object.entries(data)
                  .filter(([name]) => isVisibleColumn(name, operation.title))
                  .map(([name, value]) => (
                    <div className="grid gap-1 sm:grid-cols-[10rem_1fr]" key={name}>
                      <dt className="text-muted-foreground">{getColumnLabel(name, formatLabel)}</dt>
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
