import { Table } from '@/shared/components/data-table/table'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { EmptyState } from '@/shared/components/feedback/empty-state'
import { ErrorState } from '@/shared/components/feedback/error-state'
import { LoadingState } from '@/shared/components/feedback/loading-state'
import { PageHeader } from '@/shared/components/common/page-header'
import { ConfirmDialog } from '@/shared/components/feedback/confirm-dialog'
import { Badge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'
import { formatYangonDate } from '@/shared/lib/date'
import { useEmployees } from '../hooks/use-employees'
import type { Employee } from '../api/employees.api'

export function EmployeesPage({
  businessId,
  currentUserId,
  title,
  menuButton,
}: {
  businessId: string
  currentUserId?: string
  title: string
  menuButton: ReactNode
}) {
  const { t, i18n } = useTranslation('employees')
  const { query, mutation } = useEmployees(businessId)
  const [pendingStatus, setPendingStatus] = useState<Employee | null>(null)
  const lang = i18n.language === 'my' ? 'my' : 'en'
  const members = query.data ?? []

  return (
    <>
      <PageHeader title={title} menuButton={menuButton} actions={null} />
      <div className="space-y-panel p-panel md:p-6">
        <p className="type-secondary">{t('ownerOnly')}</p>
        {query.isPending ? (
          <LoadingState label={t('loading')} />
        ) : query.isError ? (
          <ErrorState
            title={t('unavailable')}
            description={t('loadError')}
            retryLabel={t('retry')}
            onRetry={() => void query.refetch()}
          />
        ) : members.length === 0 ? (
          <EmptyState title={t('empty')} />
        ) : (
          <div className="@container overflow-hidden rounded-ds-lg border bg-surface">
            <Table className="member-table">
              <thead className="border-b bg-surface-shell text-muted-text">
                <tr>
                  {['employee', 'email', 'role', 'status', 'joined', 'manage'].map((key) => (
                    <th key={key} scope="col" className="px-4 py-3 font-semibold">
                      {t(key)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y">
                {members.map((member) => {
                  const editable = member.role !== 'OWNER' && member.userId !== currentUserId
                  return (
                    <tr key={member.id}>
                      <td data-label={t('employee')} className="px-4 py-3 font-medium">
                        {member.name}
                      </td>
                      <td data-label={t('email')} className="px-4 py-3">
                        {member.email ?? '—'}
                      </td>
                      <td data-label={t('role')} className="px-4 py-3">
                        {editable ? (
                          <select
                            className="field-control min-w-32"
                            aria-label={t('roleFor', { name: member.name })}
                            value={member.role}
                            disabled={mutation.isPending}
                            onChange={(event) =>
                              mutation.mutate({
                                memberId: member.id,
                                change: { role: event.target.value as 'MANAGER' | 'STAFF' },
                              })
                            }
                          >
                            <option value="MANAGER">{t('MANAGER')}</option>
                            <option value="STAFF">{t('STAFF')}</option>
                          </select>
                        ) : (
                          t(member.role)
                        )}
                      </td>
                      <td data-label={t('status')} className="px-4 py-3">
                        <Badge variant={member.status === 'ACTIVE' ? 'success' : 'danger'}>
                          {t(member.status === 'ACTIVE' ? 'active' : 'suspended')}
                        </Badge>
                      </td>
                      <td data-label={t('joined')} className="px-4 py-3">
                        {formatYangonDate(member.joinedAt, lang)}
                      </td>
                      <td data-label={t('manage')} className="px-4 py-3">
                        {editable && (
                          <Button
                            variant={member.status === 'ACTIVE' ? 'outline' : 'default'}
                            size="sm"
                            disabled={mutation.isPending}
                            onClick={() => setPendingStatus(member)}
                          >
                            {t(member.status === 'ACTIVE' ? 'suspend' : 'activate')}
                          </Button>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </Table>
          </div>
        )}
        {mutation.isError && (
          <p role="alert" className="text-danger">
            {t('saveError')}
          </p>
        )}
        {mutation.isSuccess && (
          <p role="status" className="text-success">
            {t('saved')}
          </p>
        )}
      </div>
      <ConfirmDialog
        open={pendingStatus !== null}
        onOpenChange={(open) => {
          if (!open) setPendingStatus(null)
        }}
        title={t(pendingStatus?.status === 'ACTIVE' ? 'suspend' : 'activate')}
        description={t('confirmStatus', { name: pendingStatus?.name ?? '' })}
        confirmLabel={t('confirm')}
        cancelLabel={t('cancel')}
        destructive={pendingStatus?.status === 'ACTIVE'}
        loading={mutation.isPending}
        onConfirm={() => {
          if (!pendingStatus) return
          mutation.mutate(
            {
              memberId: pendingStatus.id,
              change: { status: pendingStatus.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE' },
            },
            { onSuccess: () => setPendingStatus(null) },
          )
        }}
      />
    </>
  )
}
