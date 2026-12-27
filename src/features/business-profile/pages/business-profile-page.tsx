import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Pencil } from 'lucide-react'
import { isDemoWorkspace } from '@/shared/constants/app.constants'
import { PageHeader } from '@/shared/components/common/page-header'
import { Button } from '@/shared/components/ui/button'
import { ErrorState } from '@/shared/components/feedback/error-state'
import { LoadingSkeleton } from '@/shared/components/feedback/loading-skeleton'
import { ToastBanner } from '@/shared/components/feedback/toast-banner'
import { useBusinessProfile } from '../hooks/use-business-profile'
import { InvalidProfile } from '../api/profile-storage'
import { ProfileOverview } from '../components/profile-overview'
import { BusinessProfileForm } from '../components/business-profile-form'

interface Props {
  businessId: string
  title: string
  menuButton: ReactNode
  canEdit?: boolean
}

export function BusinessProfilePage(props: Props) {
  const { t } = useTranslation('business')
  const query = useBusinessProfile(props.businessId, true)
  const [editing, setEditing] = useState(false)
  const [saved, setSaved] = useState(false)
  const damaged = query.error instanceof InvalidProfile
  const profile = query.data
  const live = !isDemoWorkspace(props.businessId)
  const canEdit = props.canEdit ?? true

  if (canEdit && (editing || damaged || (query.isSuccess && !profile)))
    return (
      <BusinessProfileForm
        {...props}
        initial={profile ?? undefined}
        damaged={damaged}
        onExit={(success) => {
          setSaved(success)
          setEditing(false)
          window.scrollTo(0, 0)
        }}
      />
    )

  return (
    <>
      <PageHeader
        menuButton={props.menuButton}
        title={props.title}
        description={t(live ? 'server' : 'device')}
        actions={
          profile && canEdit ? (
            <Button
              className="shrink-0"
              onClick={() => {
                setSaved(false)
                setEditing(true)
              }}
            >
              <Pencil size={15} aria-hidden />
              {t('edit')}
            </Button>
          ) : null
        }
      />
      <div className="p-panel md:p-6">
        <div className="@container mx-auto max-w-5xl space-y-4">
          {saved && (
            <ToastBanner
              kind="success"
              message={t(live ? 'savedServer' : 'saved')}
              onDismiss={() => setSaved(false)}
            />
          )}
          {query.isPending ? (
            <LoadingSkeleton rows={5} />
          ) : query.isError ? (
            <ErrorState
              title={t('error')}
              description={t(live ? 'apiStorage' : 'storage')}
              retryLabel={t('retry')}
              onRetry={() => void query.refetch()}
            />
          ) : profile ? (
            <ProfileOverview profile={profile} />
          ) : (
            <p role="status" className="type-secondary">
              {t('ownerOnly')}
            </p>
          )}
        </div>
      </div>
    </>
  )
}
