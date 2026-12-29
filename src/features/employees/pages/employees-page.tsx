import { Table } from '@/shared/components/data-table/table'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { EmptyState } from '@/shared/components/feedback/empty-state'
import { ErrorState } from '@/shared/components/feedback/error-state'
import { LoadingState } from '@/shared/components/feedback/loading-state'
import { PageHeader } from '@/shared/components/common/page-header'
import { ConfirmDialog } from '@/shared/components/feedback/confirm-dialog'
import { StatusBadge } from '@/shared/components/common/status-badge'
import { ToastBanner } from '@/shared/components/feedback/toast-banner'
import { Button } from '@/shared/components/ui/button'
import { formatYangonDate } from '@/shared/lib/date'
import { useEmployees } from '../hooks/use-employees'
import type { Employee, EmployeeInvitation } from '../api/employees.api'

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
  const { query, mutation, invitations, inviteMutation, revokeInvitationMutation } =
    useEmployees(businessId)
  const [pendingStatus, setPendingStatus] = useState<Employee | null>(null)
  const [pendingInvitation, setPendingInvitation] = useState<EmployeeInvitation | null>(null)
  const [inviteOpen, setInviteOpen] = useState(false)
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<'MANAGER' | 'STAFF'>('STAFF')
  const lang = i18n.language === 'my' ? 'my' : 'en'
  const members = query.data ?? []

  return (
    <>
      <PageHeader
        title={title}
        menuButton={menuButton}
        actions={
          inviteOpen ? null : (
            <Button onClick={() => setInviteOpen(true)}>{t('inviteEmployee')}</Button>
          )
        }
      />
      <div className="mx-auto max-w-6xl space-y-panel p-panel md:p-6">
        <p className="type-secondary">{t('ownerOnly')}</p>
        {inviteOpen && (
          <form
            className="space-y-4 rounded-ds-lg border border-border-card bg-surface p-5"
            onSubmit={(event) => {
              event.preventDefault()
              inviteMutation.mutate(
                { email, role },
                {
                  onSuccess: () => {
                    setEmail('')
                    setInviteOpen(false)
                  },
                },
              )
            }}
          >
            <h2 className="type-section">{t('inviteTitle')}</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="grid gap-1 text-sm font-medium">
                {t('email')}
                <input
                  className="field-control"
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={254}
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
              </label>
              <label className="grid gap-1 text-sm font-medium">
                {t('role')}
                <select
                  className="field-control"
                  value={role}
                  onChange={(event) => setRole(event.target.value as 'MANAGER' | 'STAFF')}
                >
                  <option value="STAFF">{t('STAFF')}</option>
                  <option value="MANAGER">{t('MANAGER')}</option>
                </select>
              </label>
            </div>
            <p className="text-sm text-muted-text">{t('inviteHelp')}</p>
            {inviteMutation.isError && (
              <p role="alert" className="text-danger">
                {t('inviteError')}
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              <Button type="submit" disabled={inviteMutation.isPending}>
                {inviteMutation.isPending ? t('sendingInvite') : t('sendInvite')}
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={inviteMutation.isPending}
                onClick={() => setInviteOpen(false)}
              >
                {t('cancel')}
              </Button>
            </div>
          </form>
        )}
        {invitations.isPending ? (
          <LoadingState label={t('loadingInvitations')} />
        ) : invitations.isError ? (
          <ErrorState
            title={t('invitationsUnavailable')}
            description={t('loadError')}
            retryLabel={t('retry')}
            onRetry={() => void invitations.refetch()}
          />
        ) : (invitations.data?.length ?? 0) > 0 ? (
          <section className="space-y-3" aria-labelledby="pending-invitations-title">
            <h2 id="pending-invitations-title" className="type-section">
              {t('pendingInvitations')}
            </h2>
            <div className="divide-y rounded-ds-lg border bg-surface">
              {invitations.data?.map((invitation) => (
                <div
                  key={invitation.id}
                  className="flex flex-wrap items-center justify-between gap-3 p-4"
                >
                  <div>
                    <p className="font-medium">{invitation.email}</p>
                    <p className="text-sm text-muted-text">
                      {t(invitation.role)} ·{' '}
                      {t('invitationExpires', {
                        date: formatYangonDate(invitation.expiresAt, lang),
                      })}
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={revokeInvitationMutation.isPending}
                    onClick={() => setPendingInvitation(invitation)}
                  >
                    {t('revokeInvite')}
                  </Button>
                </div>
              ))}
            </div>
            {revokeInvitationMutation.isError && (
              <p role="alert" className="text-danger">
                {t('revokeError')}
              </p>
            )}
          </section>
        ) : null}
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
          <div className="@container overflow-hidden rounded-ds-lg border border-border-card bg-surface shadow-panel">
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
                        <StatusBadge
                          tone={member.status === 'ACTIVE' ? 'suite' : 'danger'}
                          label={t(member.status === 'ACTIVE' ? 'active' : 'suspended')}
                        />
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
        {mutation.isError && <ToastBanner kind="error" message={t('saveError')} />}
        {mutation.isSuccess && <ToastBanner kind="success" message={t('saved')} />}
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
      <ConfirmDialog
        open={pendingInvitation !== null}
        onOpenChange={(open) => {
          if (!open) setPendingInvitation(null)
        }}
        title={t('revokeInvite')}
        description={t('confirmRevokeInvite', { email: pendingInvitation?.email ?? '' })}
        confirmLabel={t('confirm')}
        cancelLabel={t('cancel')}
        destructive
        loading={revokeInvitationMutation.isPending}
        onConfirm={() => {
          if (!pendingInvitation) return
          revokeInvitationMutation.mutate(pendingInvitation.id, {
            onSuccess: () => setPendingInvitation(null),
          })
        }}
      />
    </>
  )
}
