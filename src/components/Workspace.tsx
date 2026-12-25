import type { NavGroupConfig } from './interfaces/NavGroupConfig'
import { InsightContext } from '../hooks/usePinnedInsight'
import { PinnedInsight } from './PinnedInsight'
import { ActivityReport } from './ActivityReport'
import type { AiAskResponse } from '../services/api'
import { useState } from 'react'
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
  Search,
  ShieldCheck,
  ShoppingCart,
  Truck,
  Users,
  Warehouse,
  X,
} from 'lucide-react'
import { type Session } from '../services/session'
import { inventoryApi } from '../services/api'
import { useAppDispatch } from '../redux/hooks'
import { toast } from '../services/toast'
import { actions, type Operation } from '../services/operations'
import { COPY, OPERATION_TITLES } from '../constants/copy'
import { A11Y_COPY } from '../constants/accessibility'
import { DASHBOARD_COPY } from '../constants/dashboard'
import { ALL_API_TAGS } from '../constants/api'
import { ROLES, type AccessRole } from '../constants/roles'
import { buildTaskPath, ROUTES } from '../constants/routes'
import { AuditHistory } from './AuditHistory'

import { NAV_GROUP_LABELS } from '../constants/workspace'

import { cn } from '../helpers/styles'
import { DashboardOverview } from './DashboardOverview'
import { AiAssistant } from './AiAssistant'
import { AiAssistantBubble } from './AiAssistantBubble'
import { BrandLogo } from './BrandLogo'
import { RefreshButton } from './RefreshButton'
import { ThemeSwitch } from './ThemeSwitch'

import { Button } from './ui/button'
import { Input } from './ui/input'

import { ApprovalQueueView } from './ApprovalQueueView'
import { PurchaseOrdersView } from './PurchaseOrdersView'
import { OperationForm } from './OperationForm'
const buildSlug = (title: string) => title.toLowerCase().replaceAll(' ', '-')

const NAV_GROUPS: readonly NavGroupConfig[] = [
  {
    id: 'fulfillment',
    label: NAV_GROUP_LABELS.fulfillment,
    icon: Truck,
    titles: [
      OPERATION_TITLES.transfers,
      OPERATION_TITLES.newTransfer,
      OPERATION_TITLES.approveTransfer,
      OPERATION_TITLES.cancelTransfer,
      OPERATION_TITLES.dispatchTransfer,
      OPERATION_TITLES.receiveTransfer,
      OPERATION_TITLES.customers,
      OPERATION_TITLES.newCustomer,
      OPERATION_TITLES.salesOrders,
      OPERATION_TITLES.newOrder,
      OPERATION_TITLES.allocateOrder,
      OPERATION_TITLES.cancelOrder,
      OPERATION_TITLES.dispatchOrder,
      OPERATION_TITLES.returnOrder,
      OPERATION_TITLES.editCustomer,
      OPERATION_TITLES.pickOrder,
      OPERATION_TITLES.packOrder,
      OPERATION_TITLES.writeOff,
      OPERATION_TITLES.adjustment,
      OPERATION_TITLES.shipOrder,
      OPERATION_TITLES.cycleCounts,
      OPERATION_TITLES.newCount,
      OPERATION_TITLES.approveCount,
    ],
  },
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
    titles: [
      OPERATION_TITLES.editProduct,
      OPERATION_TITLES.stockLimits,
      OPERATION_TITLES.catalog,
      OPERATION_TITLES.newProduct,
    ],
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
    titles: [
      OPERATION_TITLES.editSupplier,
      OPERATION_TITLES.addSupplierPrice,
      OPERATION_TITLES.supplierDirectory,
      OPERATION_TITLES.newSupplier,
    ],
  },
  {
    id: 'purchasing',
    label: NAV_GROUP_LABELS.purchasing,
    icon: ShoppingCart,
    titles: [
      OPERATION_TITLES.submitPurchaseOrder,
      OPERATION_TITLES.approvePurchaseOrder,
      OPERATION_TITLES.sendPurchaseOrder,
      OPERATION_TITLES.receivePurchaseOrder,
      OPERATION_TITLES.returnPurchaseOrder,
      OPERATION_TITLES.purchaseOrders,
      OPERATION_TITLES.newPurchaseOrder,
    ],
  },
  {
    id: 'governance',
    label: NAV_GROUP_LABELS.governance,
    icon: ShieldCheck,
    titles: [
      OPERATION_TITLES.rulesDirectory,
      OPERATION_TITLES.publishRule,
      OPERATION_TITLES.evaluateRule,
      OPERATION_TITLES.decideApproval,
      OPERATION_TITLES.approvalQueue,
      OPERATION_TITLES.activityReport,
      OPERATION_TITLES.supplierReport,
      OPERATION_TITLES.valuationReport,
      OPERATION_TITLES.auditHistory,
    ],
  },
  {
    id: 'administration',
    label: NAV_GROUP_LABELS.administration,
    icon: Users,
    titles: [
      OPERATION_TITLES.userDirectory,
      OPERATION_TITLES.changeAccess,
      OPERATION_TITLES.adminReset,
    ],
  },
]

function findGroupIdForSlug(slug: string | undefined): string | null {
  if (!slug) return null
  const group = NAV_GROUPS.find((entry) => entry.titles.some((title) => buildSlug(title) === slug))
  return group?.id ?? null
}

export function Workspace({ session, onLogout }: { session: Session; onLogout?: () => void }) {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [expandedGroup, setExpandedGroup] = useState<string | null>(() => {
    const match = window.location.pathname.match(/\/task\/([^/]+)/)
    return findGroupIdForSlug(match?.[1]) ?? 'inventory'
  })

  const { data: summary } = inventoryApi.useDashboardQuery()
  const { data: purchaseOrders = [] } = inventoryApi.usePurchaseOrdersQuery()
  const pendingCount = summary?.pendingApprovals ?? 0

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
    dispatch(inventoryApi.util.invalidateTags([...ALL_API_TAGS]))
    toast.info(DASHBOARD_COPY.syncButton)
  }

  const sidebarContent = (
    <>
      <div className="flex shrink-0 items-center justify-between border-b px-4 py-3">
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

      <div className="shrink-0 px-3 pt-3 pb-3">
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
      <div className="shrink-0 border-t p-3">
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

  const [pinned, pin] = useState<AiAskResponse | null>(null)
  return (
    <InsightContext.Provider value={{ pinned, pin }}>
      <div className="flex h-screen overflow-hidden bg-background">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground focus:text-sm"
        >
          {A11Y_COPY.skipToMain}
        </a>

        {/* Desktop Sidebar */}
        <aside className="hidden h-full w-64 shrink-0 flex-col overflow-hidden border-r bg-sidebar md:flex">
          {sidebarContent}
        </aside>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-40 flex md:hidden" role="dialog" aria-modal="true">
            <div
              className="fixed inset-0 bg-foreground/30 backdrop-blur-[1px]"
              onClick={() => setMobileMenuOpen(false)}
            />
            <aside className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col overflow-hidden border-r bg-sidebar shadow-xl">
              {sidebarContent}
            </aside>
          </div>
        )}

        {/* Main Column */}
        <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden">
          <header className="z-10 flex shrink-0 flex-wrap items-center justify-between gap-3 border-b bg-card/95 px-4 py-3 backdrop-blur sm:px-5">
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
                aria-label={DASHBOARD_COPY.alertsButton}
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
                <Button
                  size="sm"
                  onClick={() => navigateToTitle(OPERATION_TITLES.newPurchaseOrder)}
                >
                  <Plus className="size-3.5" aria-hidden="true" />
                  <span>{DASHBOARD_COPY.exportButton}</span>
                </Button>
              )}
            </div>
          </header>

          <main
            id="main-content"
            tabIndex={-1}
            className="flex-1 overflow-y-auto focus:outline-none"
          >
            <div className="mx-auto w-full max-w-7xl p-4 pb-24 sm:p-5 sm:pb-24">
              <Routes>
                <Route
                  path={ROUTES.home}
                  element={
                    <>
                      <PinnedInsight />
                      <DashboardOverview onNavigate={navigateToTitle} />
                    </>
                  }
                />
                <Route path={ROUTES.assistant} element={<AiAssistant />} />
                <Route
                  path={ROUTES.task}
                  element={<Task available={available} session={session} />}
                />
                <Route
                  path={ROUTES.wildcard}
                  element={
                    <>
                      <PinnedInsight />
                      <DashboardOverview onNavigate={navigateToTitle} />
                    </>
                  }
                />
              </Routes>
            </div>
          </main>
        </div>

        <AiAssistantBubble />
      </div>
    </InsightContext.Provider>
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
  if (
    operation.title === OPERATION_TITLES.activityReport ||
    operation.title === OPERATION_TITLES.supplierReport
  )
    return <ActivityReport session={session} operation={operation} />
  if (operation.title === OPERATION_TITLES.auditHistory)
    return <AuditHistory session={session} operation={operation} />
  if (operation.title === OPERATION_TITLES.approvalQueue) {
    return <ApprovalQueueView isAdmin={session.role === ROLES.administrator} />
  }
  if (operation.title === OPERATION_TITLES.purchaseOrders) {
    return <PurchaseOrdersView session={session} />
  }
  return <OperationForm key={taskId} operation={operation} session={session} />
}
