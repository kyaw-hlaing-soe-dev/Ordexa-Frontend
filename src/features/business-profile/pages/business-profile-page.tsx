import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { isDemoWorkspace } from '@/shared/constants/app.constants'
import { PageHeader } from '@/shared/components/common/page-header'
import { Button } from '@/shared/components/ui/button'
import { ErrorState } from '@/shared/components/feedback/error-state'
import { LoadingState } from '@/shared/components/feedback/loading-state'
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
        actions={
          <>
            <span className="type-secondary" role="status">
              {t(saved ? (live ? 'savedServer' : 'saved') : live ? 'server' : 'device')}
            </span>
            {profile && canEdit && (
              <Button
                className="shrink-0"
                onClick={() => {
                  setSaved(false)
                  setEditing(true)
                }}
              >
                {t('edit')}
              </Button>
            )}
          </>
        }
      />
      <div className="p-panel md:p-6">
        <div className="@container mx-auto max-w-6xl">
          {query.isPending ? (
            <LoadingState label={t('loading')} />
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
