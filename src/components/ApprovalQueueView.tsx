import { useLanguage } from '../hooks/useLanguage'
import { Check, X } from 'lucide-react'

import { inventoryApi, type ApprovalRow } from '../services/api'

import { toast } from '../services/toast'

import { COPY, formatLabel, OPERATION_TITLES } from '../constants/copy'
import { PAGE_DESCRIPTIONS } from '../constants/accessibility'

import { API_PATHS, HTTP_METHODS } from '../constants/api'

import { DISPLAY_TOKENS, RECORD_STATUS } from '../constants/status'

import { WORKSPACE_COPY } from '../constants/workspace'

import { RefreshButton } from './RefreshButton'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'

import { EmptyState } from './ui/empty-state'

import { getStatusVariant, StatusBadge } from './ui/status-badge'

export function ApprovalQueueView({ isAdmin }: { isAdmin: boolean }) {
  const { t } = useLanguage()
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
      <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-4 border-b">
        <div className="min-w-0 flex-1 space-y-1">
          <CardTitle>{t(OPERATION_TITLES.approvalQueue)}</CardTitle>
          <CardDescription>{t(PAGE_DESCRIPTIONS[OPERATION_TITLES.approvalQueue]!)}</CardDescription>
        </div>
        <RefreshButton onClick={() => void refetch()} loading={isLoading} />
      </CardHeader>
      <CardContent className="pt-5">
        {approvals.length === 0 ? (
          <EmptyState message={t(COPY.empty)} />
        ) : (
          <div className="grid gap-3">
            {approvals.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-4 rounded-xl border bg-muted/20 p-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-sm">{formatLabel(item.ruleKind)}</span>
                    <StatusBadge variant="muted">
                      {DISPLAY_TOKENS.versionPrefix}
                      {item.ruleVersion}
                    </StatusBadge>
                    <StatusBadge variant={getStatusVariant(item.status)}>
                      {t(item.status)}
                    </StatusBadge>
                  </div>
                  <p className="break-words text-muted-foreground text-sm">{item.reason}</p>
                </div>
                {isAdmin && item.status === RECORD_STATUS.pending && (
                  <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                    <Button size="sm" disabled={isActing} onClick={() => void decide(item, true)}>
                      <Check className="size-3.5" />
                      <span>{t(WORKSPACE_COPY.approveAction)}</span>
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={isActing}
                      onClick={() => void decide(item, false)}
                    >
                      <X className="size-3.5" />
                      <span>{t(WORKSPACE_COPY.rejectAction)}</span>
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
