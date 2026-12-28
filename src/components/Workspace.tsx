import type { NavGroupConfig } from './interfaces/NavGroupConfig'
import { ActivityReport } from './ActivityReport'
import { useState } from 'react'
import { useLanguage } from '../hooks/useLanguage'
import { LanguageSwitch } from './LanguageSwitch'
import { NavLink, Route, Routes, useNavigate, useParams } from 'react-router-dom'
import {
  Boxes,
  FileText,
  Truck,
  ChevronDown,
  ChevronRight,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Users,
  X,
} from 'lucide-react'
import { type Session } from '../services/session'
import { inventoryApi } from '../services/api'
import { actions, type Operation } from '../services/operations'
import { COPY, OPERATION_TITLES } from '../constants/copy'
import { A11Y_COPY } from '../constants/accessibility'
import { COMMAND_PALETTE_COPY } from '../constants/commandPalette'
import { DASHBOARD_COPY } from '../constants/dashboard'
import { ROLES, type AccessRole } from '../constants/roles'
import { buildTaskPath, ROUTES } from '../constants/routes'
import { RELATED_TASKS } from '../constants/relatedTasks'
import { AuditHistory } from './AuditHistory'
import { CommandPalette } from './CommandPalette'

import { NAV_GROUP_LABELS } from '../constants/workspace'

import { cn } from '../helpers/styles'
import { DashboardOverview } from './DashboardOverview'
import { BrandLogo } from './BrandLogo'
import { ThemeSwitch } from './ThemeSwitch'

import { Button } from './ui/button'
import { Input } from './ui/input'

import { ApprovalQueueView } from './ApprovalQueueView'
import { PurchaseOrdersView } from './PurchaseOrdersView'
import { OperationForm } from './OperationForm'
const buildSlug = (title: string) => title.toLowerCase().replaceAll(' ', '-')

const NAV_GROUPS: readonly NavGroupConfig[] = [
  {
    id: 'inventory',
    label: NAV_GROUP_LABELS.inventory,
    icon: Boxes,
    titles: [
      OPERATION_TITLES.stockBalances,
      OPERATION_TITLES.catalog,
      OPERATION_TITLES.openingStock,
      OPERATION_TITLES.stockLedger,
      OPERATION_TITLES.cycleCounts,
    ],
  },
  {
    id: 'purchasing',
    label: NAV_GROUP_LABELS.purchasing,
    icon: ShoppingCart,
    titles: [
      OPERATION_TITLES.purchaseOrders,
      OPERATION_TITLES.newPurchaseOrder,
      OPERATION_TITLES.receivePurchaseOrder,
      OPERATION_TITLES.supplierDirectory,
      OPERATION_TITLES.newSupplier,
    ],
  },
  {
    id: 'fulfillment',
    label: NAV_GROUP_LABELS.fulfillment,
    icon: Truck,
    titles: [
      OPERATION_TITLES.salesOrders,
      OPERATION_TITLES.newOrder,
      OPERATION_TITLES.transfers,
      OPERATION_TITLES.newTransfer,
      OPERATION_TITLES.customers,
    ],
  },
  {
    id: 'reports',
    label: NAV_GROUP_LABELS.reports,
    icon: FileText,
    titles: [
      OPERATION_TITLES.valuationReport,
      OPERATION_TITLES.activityReport,
      OPERATION_TITLES.supplierReport,
      OPERATION_TITLES.auditHistory,
    ],
  },
  {
    id: 'governance',
    label: NAV_GROUP_LABELS.governance,
    icon: ShieldCheck,
    titles: [OPERATION_TITLES.approvalQueue],
  },
  {
    id: 'administration',
    label: NAV_GROUP_LABELS.administration,
    icon: Users,
    titles: [
      OPERATION_TITLES.warehouseDirectory,
      OPERATION_TITLES.userDirectory,
      OPERATION_TITLES.changeAccess,
    ],
  },
]

function findGroupIdForSlug(slug: string | undefined): string | null {
  if (!slug) {
    return null
  }
  const group = NAV_GROUPS.find((entry) => entry.titles.some((title) => buildSlug(title) === slug))
  return group?.id ?? null
}

export function Workspace({ session, onLogout }: { session: Session; onLogout?: () => void }) {
  const navigate = useNavigate()
  const { t } = useLanguage()
  const [search, setSearch] = useState('')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [expandedGroup, setExpandedGroup] = useState<string | null>(() => {
    const match = window.location.pathname.match(/\/task\/([^/]+)/)
    return findGroupIdForSlug(match?.[1]) ?? 'inventory'
  })

  const { data: summary } = inventoryApi.useDashboardQuery()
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

  const sidebarContent = (
    <>
      <div className="flex shrink-0 items-center justify-between border-b px-4 py-3">
        <BrandLogo />
        <button
          type="button"
          aria-label={t(A11Y_COPY.closeMenu)}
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
            aria-label={t(DASHBOARD_COPY.searchPlaceholder)}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={t(DASHBOARD_COPY.searchPlaceholder)}
            className="h-9 bg-card pl-8 text-xs"
          />
        </div>
      </div>

      <nav
        aria-label={t(A11Y_COPY.sidebarNav)}
        className="flex-1 space-y-1 overflow-y-auto px-3 pb-4"
      >
        <p className="mb-1.5 px-2.5 font-semibold text-[11px] text-muted-foreground tracking-wider">
          {t(DASHBOARD_COPY.mainSection)}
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
          <span>{t(DASHBOARD_COPY.dashboardNav)}</span>
        </NavLink>

        {NAV_GROUPS.map((group) => {
          const groupItems = group.titles
            .map((title) => availableByTitle.get(title))
            .filter((item): item is Operation => Boolean(item))
            .filter(
              (item) =>
                !normalizedSearch ||
                t(item.title).toLowerCase().includes(normalizedSearch) ||
                item.title.toLowerCase().includes(normalizedSearch) ||
                t(group.label).toLowerCase().includes(normalizedSearch),
            )

          if (groupItems.length === 0) {
            return null
          }

          const isOpen = normalizedSearch.length > 0 || expandedGroup === group.id
          const GroupIcon = group.icon
          const groupBadge =
            group.id === 'governance' && pendingCount > 0
              ? pendingCount
              : group.id === 'purchasing' && (summary?.openPurchaseOrders ?? 0) > 0
                ? (summary?.openPurchaseOrders ?? 0)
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
                  <span className="truncate">{t(group.label)}</span>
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
                      {t(action.title)}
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
              <p className="truncate font-semibold text-xs">{t(session.role)}</p>
              <p className="truncate text-[11px] text-muted-foreground">{t(COPY.brand)}</p>
            </div>
          </div>
          {onLogout && (
            <button
              type="button"
              aria-label={t(DASHBOARD_COPY.signOutLabel)}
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
    <div className="flex h-dvh overflow-hidden bg-background">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground focus:text-sm"
      >
        {t(A11Y_COPY.skipToMain)}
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
          <div className="flex min-w-0 items-center gap-2.5">
            <Button
              variant="outline"
              size="sm"
              className="md:hidden"
              aria-label={t(A11Y_COPY.mobileMenuToggle)}
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu className="size-4" aria-hidden="true" />
            </Button>
            <h1 className="truncate font-semibold text-base tracking-tight">
              <Routes>
                <Route path={ROUTES.home} element={<>{t(DASHBOARD_COPY.overviewTitle)}</>} />
                <Route path={ROUTES.task} element={<TaskHeading available={available} />} />
                <Route path={ROUTES.wildcard} element={<>{t(DASHBOARD_COPY.overviewTitle)}</>} />
              </Routes>
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setPaletteOpen(true)}
              className="gap-2 text-muted-foreground hover:text-foreground"
            >
              <Sparkles className="size-3.5 text-primary" aria-hidden="true" />
              <span className="hidden sm:inline">{t(COMMAND_PALETTE_COPY.triggerLabel)}</span>
              <kbd className="hidden rounded border bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground md:inline">
                {COMMAND_PALETTE_COPY.shortcutHint}
              </kbd>
            </Button>
            <LanguageSwitch />
            <ThemeSwitch />
          </div>
        </header>

        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 overflow-y-auto overflow-x-hidden focus:outline-none"
        >
          <div className="mx-auto w-full max-w-7xl p-4 pb-24 sm:p-5 sm:pb-24">
            <Routes>
              <Route
                path={ROUTES.home}
                element={
                  <>
                    <DashboardOverview
                      onNavigate={navigateToTitle}
                      canNavigate={(title) => availableByTitle.has(title)}
                    />
                  </>
                }
              />
              <Route
                path={ROUTES.task}
                element={<Task available={available} session={session} />}
              />
              <Route
                path={ROUTES.wildcard}
                element={
                  <>
                    <DashboardOverview
                      onNavigate={navigateToTitle}
                      canNavigate={(title) => availableByTitle.has(title)}
                    />
                  </>
                }
              />
            </Routes>
          </div>
        </main>
      </div>

      <CommandPalette
        open={paletteOpen}
        onOpenChange={setPaletteOpen}
        onNavigateTitle={navigateToTitle}
        onNavigateHome={() => {
          setExpandedGroup(null)
          setMobileMenuOpen(false)
          navigate(ROUTES.home)
        }}
        availableTitles={available.map((item) => item.title)}
      />
    </div>
  )
}

function TaskHeading({ available }: { available: Operation[] }) {
  const { taskId } = useParams()
  const { t } = useLanguage()
  const operation = available.find((action) => buildSlug(action.title) === taskId)
  return <>{t(operation?.title ?? DASHBOARD_COPY.overviewTitle)}</>
}

function TaskLinks({ title, available }: { title: string; available: Operation[] }) {
  const { t } = useLanguage()
  const allowedTitles = new Set(available.map((operation) => operation.title))
  const links = (RELATED_TASKS[title] ?? []).filter((item) => allowedTitles.has(item))
  if (!links.length) {
    return null
  }

  return (
    <div className="flex flex-wrap gap-2">
      {links.map((item) => (
        <Button key={item} asChild size="sm" variant="outline">
          <NavLink to={buildTaskPath(buildSlug(item))}>{t(item)}</NavLink>
        </Button>
      ))}
    </div>
  )
}

function Task({ available, session }: { available: Operation[]; session: Session }) {
  const { taskId } = useParams()
  const { t } = useLanguage()
  const operation = available.find((action) => buildSlug(action.title) === taskId)
  if (!operation) {
    return <p>{t(COPY.summary)}</p>
  }
  if (
    operation.title === OPERATION_TITLES.activityReport ||
    operation.title === OPERATION_TITLES.supplierReport
  ) {
    return <ActivityReport session={session} operation={operation} />
  }
  if (operation.title === OPERATION_TITLES.auditHistory) {
    return <AuditHistory session={session} operation={operation} />
  }
  if (operation.title === OPERATION_TITLES.approvalQueue) {
    return <ApprovalQueueView isAdmin={session.role === ROLES.administrator} />
  }
  if (operation.title === OPERATION_TITLES.purchaseOrders) {
    return (
      <div className="grid gap-3">
        <TaskLinks title={operation.title} available={available} />
        <PurchaseOrdersView session={session} />
      </div>
    )
  }
  return (
    <div className="grid gap-3">
      <TaskLinks title={operation.title} available={available} />
      <OperationForm key={taskId} operation={operation} session={session} />
    </div>
  )
}
