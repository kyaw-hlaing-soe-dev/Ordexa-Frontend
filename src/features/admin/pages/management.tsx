import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import {
  features,
  roles,
  settingsSchema,
  type PlatformAdmin,
  type PlatformSettings,
} from '../types/admin'
import { useAdmin, useCopy } from '../hooks/use-admin'
import { Actions, Editor, List, RecordLink, Status } from '../components/controls'
import { Quotas } from './usage'

function Access({ entry, revoke = false }: { entry?: PlatformAdmin; revoke?: boolean }) {
  const { t } = useCopy()
  const { data, save, live } = useAdmin()
  const availableRoles = live ? (['SUPER_ADMIN'] as const) : roles
  const candidates = data.users.filter(
    (u) => u.active && !data.admins.some((a) => a.user === u.id && (a.active ?? true)),
  )
  const type = revoke ? 'revoke' : entry ? 'role' : 'grant'
  return (
    <Editor
      title={t(type)}
      description={
        entry ? (data.users.find((u) => u.id === entry.user)?.name ?? '') : t('chooseUser')
      }
      trigger={
        <Button
          variant={entry ? 'outline' : 'default'}
          size={entry ? 'sm' : 'default'}
          disabled={!entry && !candidates.length}
        >
          {t(type)}
        </Button>
      }
    >
      {(close) => (
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault()
            const form = new FormData(e.currentTarget)
            if (entry && revoke) save({ type: 'revoke', id: entry.user }, close)
            else
              save(
                {
                  type: entry ? 'role' : 'grant',
                  id: entry?.user ?? String(form.get('user')),
                  role: roles.find((r) => r === form.get('role')) ?? 'VIEWER',
                },
                close,
              )
          }}
        >
          {!entry && (
            <label className="block">
              {t('user')}
              <select name="user" className="field-control" required defaultValue="">
                <option value="" disabled>
                  {t('chooseUser')}
                </option>
                {candidates.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          {!revoke && (
            <label className="block">
              {t('role')}
              <select name="role" className="field-control" defaultValue={entry?.role ?? 'VIEWER'}>
                {availableRoles.map((r) => (
                  <option key={r} value={r}>
                    {t(r)}
                  </option>
                ))}
              </select>
            </label>
          )}
          <Actions close={close} label={revoke ? 'revoke' : 'save'} danger={revoke} />
        </form>
      )}
    </Editor>
  )
}
export function Administrators() {
  const { data, live, currentUserId } = useAdmin()
  const { t } = useCopy()
  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Access />
      </div>
      <List
        label="administrators"
        rows={data.admins.map((a) => ({
          ...a,
          id: a.user,
          profile: data.users.find((u) => u.id === a.user),
        }))}
        columns={[
          {
            label: t('user'),
            cell: (a) => a.profile && <RecordLink row={a.profile} kind="users" />,
          },
          { label: t('role'), cell: (a) => t(a.role) },
          {
            label: t('status'),
            cell: (a) => <Status active={a.active ?? !!a.profile?.active} />,
          },
          {
            label: t('manage'),
            cell: (a) =>
              a.user === currentUserId ? (
                t('you')
              ) : (
                <div className="flex flex-wrap gap-2">
                  {a.profile?.active && !live && <Access entry={a} />}
                  <Access entry={a} revoke />
                </div>
              ),
          },
        ]}
      />
    </div>
  )
}
export function Reset() {
  const { t } = useCopy()
  const { save } = useAdmin()
  return (
    <Editor
      title={t('reset')}
      description={t('resetHelp')}
      trigger={<Button variant="outline">{t('reset')}</Button>}
    >
      {(close) => (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            save({ type: 'reset' }, close)
          }}
        >
          <Actions close={close} label="reset" danger />
        </form>
      )}
    </Editor>
  )
}
export function Settings() {
  const { t } = useCopy()
  const { data, save, busy, live } = useAdmin()
  const {
    register,
    handleSubmit,
    control,
    reset,
    setValue,
    formState: { errors, isDirty },
  } = useForm<PlatformSettings>({
    resolver: zodResolver(settingsSchema),
    defaultValues: data.settings,
  })
  const defaults = useWatch({ control, name: 'defaults' })
  return (
    <div className="max-w-2xl space-y-6">
      <form
        className="space-y-6 rounded-ds-lg border bg-surface shadow-panel p-panel sm:p-6"
        onSubmit={handleSubmit((value) => save({ type: 'settings', value }, () => reset(value)))}
      >
        <h2 className="type-subsection">{t('general')}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label>
            {t('name')}
            <Input {...register('name')} maxLength={60} />
          </label>
          <label>
            {t('language')}
            <select className="field-control" {...register('language')}>
              <option value="my">မြန်မာ</option>
              <option value="en">English</option>
            </select>
          </label>
          <label>
            {t('timezone')}
            <Input value="Asia/Yangon" readOnly />
          </label>
          <label>
            {t('currency')}
            <Input value="MMK" readOnly />
          </label>
        </div>
        {errors.name && (
          <p role="alert" className="text-danger">
            {t('required')}
          </p>
        )}
        {(live
          ? ([['registrationTitle', ['registration', 'defaultActive']]] as const)
          : ([
              ['registrationTitle', ['registration', 'defaultActive']],
              ['feature', features],
            ] as const)
        ).map(([title, keys]) => (
          <fieldset key={title} className="space-y-3 border-t pt-3">
            <legend className="type-subsection pr-3">{t(title)}</legend>
            {keys.map((k) => (
              <label key={k} className="flex items-center gap-2">
                <input type="checkbox" {...register(k)} />
                {t(k)}
              </label>
            ))}
          </fieldset>
        ))}
        {live ? (
          <p role="status" className="type-secondary">
            {t('liveLimitsNotice')}
          </p>
        ) : (
          <Editor
            drawer
            title={t('defaults')}
            description={t('defaultHelp')}
            trigger={
              <Button type="button" variant="outline">
                {t('defaults')} · {defaults.monthly}
              </Button>
            }
          >
            {(close) => (
              <Quotas
                value={defaults}
                submit={(v) => {
                  setValue('defaults', v, { shouldDirty: true })
                  close()
                }}
                close={close}
              />
            )}
          </Editor>
        )}
        <div>
          <Button type="submit" disabled={!isDirty || busy}>
            {t('save')}
          </Button>
        </div>
      </form>
      {!live && (
        <div className="border-t pt-4">
          <Reset />
        </div>
      )}
    </div>
  )
}
