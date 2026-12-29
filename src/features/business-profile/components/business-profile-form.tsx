import { useEffect, useState, type ReactNode } from 'react'
import { useBlocker } from 'react-router'
import { Controller, FormProvider, useFieldArray, useForm, useFormContext } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Globe, Phone, Plus, Store, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/shared/components/common/page-header'
import { WorkspaceCard } from '@/shared/components/common/workspace-card'
import { ConfirmDialog } from '@/shared/components/feedback/confirm-dialog'
import { ToastBanner } from '@/shared/components/feedback/toast-banner'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { Textarea } from '@/shared/components/ui/textarea'
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectValue,
  SelectItem,
} from '@/shared/components/ui/select'
import { isDemoWorkspace } from '@/shared/constants/app.constants'
import { categories } from '@/shared/constants/product-categories'
import {
  contacts,
  platforms,
  profileSchema,
  type Profile,
} from '../schemas/business-profile.schema'
import { useSaveProfile } from '../hooks/use-business-profile'
import { LogoField } from './logo-field'

type FieldName = 'name' | 'description' | (typeof contacts)[number] | (typeof platforms)[number]

function Field({ name }: { name: FieldName }) {
  const { t } = useTranslation('business')
  const {
    register,
    formState: { errors },
  } = useFormContext<Profile>()
  const message = errors[name]?.message
  const props = {
    ...register(name),
    id: 'shop-' + name,
    'aria-invalid': !!message,
    'aria-describedby': message ? name + '-error' : undefined,
  }
  return (
    <div className="min-w-0 space-y-1.5 [&_input]:scroll-mb-28 [&_textarea]:scroll-mb-28">
      <label className="block text-sm font-medium text-label" htmlFor={props.id}>
        {t(name)}
        {name === 'name' ? <span className="ml-0.5 text-danger">*</span> : null}
      </label>
      {name === 'description' || name === 'address' ? (
        <Textarea {...props} rows={3} />
      ) : (
        <Input
          {...props}
          required={name === 'name'}
          type={name === 'phone' ? 'tel' : name === 'email' ? 'email' : 'text'}
        />
      )}
      {message && (
        <p id={name + '-error'} role="alert" className="text-xs font-medium text-danger">
          {t(message)}
        </p>
      )}
    </div>
  )
}

function Products() {
  const { t } = useTranslation('business')
  const {
    control,
    register,
    formState: { errors },
  } = useFormContext<Profile>()
  const { fields, append, remove } = useFieldArray({ control, name: 'products' })
  return (
    <fieldset className="min-w-0 space-y-2.5 border-0 p-0">
      <legend className="text-sm font-medium text-label">{t('products')}</legend>
      <div className="space-y-2">
        {fields.map((field, i) => (
          <div key={field.id} className="space-y-1">
            <div className="flex items-center gap-2">
              <Input
                {...register(`products.${i}.name`)}
                aria-label={t('product') + ' ' + (i + 1)}
                placeholder={t('product')}
                maxLength={180}
                aria-invalid={!!errors.products?.[i]}
              />
              <Button
                type="button"
                size="icon"
                variant="outline"
                className="shrink-0"
                aria-label={t('remove') + ' ' + (i + 1)}
                onClick={() => remove(i)}
              >
                <X size={16} aria-hidden />
              </Button>
            </div>
            {errors.products?.[i] && (
              <p role="alert" className="text-xs font-medium text-danger">
                {t('invalidProduct')}
              </p>
            )}
          </div>
        ))}
        <Button type="button" variant="outline" size="sm" onClick={() => append({ name: '' })}>
          <Plus size={15} aria-hidden />
          {t('add')}
        </Button>
      </div>
    </fieldset>
  )
}

interface Props {
  businessId: string
  title: string
  menuButton: ReactNode
  initial?: Profile
  damaged: boolean
  onExit: (saved: boolean) => void
}

export function BusinessProfileForm({
  businessId,
  title,
  menuButton,
  initial,
  damaged,
  onExit,
}: Props) {
  const { t } = useTranslation('business')
  const live = !isDemoWorkspace(businessId)
  const { t: categoryLabel } = useTranslation('categories')
  const form = useForm<Profile>({
    resolver: zodResolver(profileSchema),
    shouldFocusError: false,
    defaultValues: initial ?? {
      category: undefined,
      name: '',
      products: [{ name: '' }],
      logo: '',
      description: '',
      phone: '',
      email: '',
      city: '',
      address: '',
      facebook: '',
      telegram: '',
      tiktok: '',
    },
  })
  const { isDirty, isSubmitting } = form.formState
  const save = useSaveProfile(businessId)
  const [busy, setBusy] = useState(false)
  const [cancel, setCancel] = useState(false)
  const blocker = useBlocker(isDirty || busy)

  useEffect(() => {
    if (!isDirty && !busy) return
    function warn(event: BeforeUnloadEvent) {
      event.preventDefault()
      event.returnValue = true
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [isDirty, busy])

  const actions = (
    <>
      {initial && (
        <Button
          variant="outline"
          type="button"
          disabled={isSubmitting || busy}
          onClick={() => (isDirty ? setCancel(true) : onExit(false))}
        >
          {t('cancel')}
        </Button>
      )}
      <Button
        type="submit"
        form="profile-form"
        disabled={!isDirty || busy || isSubmitting}
        className="grow sm:grow-0"
      >
        {t(initial ? 'save' : 'create')}
      </Button>
    </>
  )

  function keepEditing() {
    setCancel(false)
    if (blocker.state === 'blocked') blocker.reset()
  }

  const submit = form.handleSubmit(
    async (values) => {
      if (busy || isSubmitting) return
      try {
        await save.mutateAsync(values)
      } catch {
        window.scrollTo(0, 0)
        return
      }
      onExit(true)
    },
    () => {
      requestAnimationFrame(() => {
        const first = document.querySelector<HTMLElement>('#profile-form [aria-invalid=true]')
        if (first) first.focus()
      })
    },
  )

  return (
    <>
      <PageHeader
        title={title}
        description={t(live ? 'server' : 'device')}
        menuButton={menuButton}
        actions={<div className="hidden shrink-0 gap-2 md:flex">{actions}</div>}
      />
      <FormProvider {...form}>
        <form
          id="profile-form"
          noValidate
          className="mx-auto max-w-6xl space-y-5 p-panel md:p-6"
          onSubmit={submit}
        >
          {save.isError && (
            <ToastBanner kind="error" message={t(live ? 'failedServer' : 'failed')} />
          )}
          {damaged && <ToastBanner kind="warning" message={t('invalid')} />}

          <fieldset
            disabled={busy || isSubmitting}
            className="grid min-w-0 gap-4 border-0 p-0 @container xl:grid-cols-2"
          >
            <WorkspaceCard className="xl:col-span-full" contentClassName="space-y-5 p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-card pb-3">
                <h2 className="flex items-center gap-2 text-base font-semibold text-text-primary">
                  <Store size={17} className="text-[var(--color-suite)]" aria-hidden />
                  {t(initial ? 'info' : 'setup')}
                </h2>
                <span className="text-xs font-medium text-text-secondary">{t('required')}</span>
              </div>

              <LogoField onBusy={setBusy} />

              <div className="grid gap-4 @lg:grid-cols-2">
                <Field name="name" />
                <Controller
                  name="category"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <div className="min-w-0 space-y-1.5 [&_input]:scroll-mb-28 [&_textarea]:scroll-mb-28">
                      <label
                        htmlFor="shop-category"
                        className="block text-sm font-medium text-label"
                      >
                        {t('category')}
                        <span className="ml-0.5 text-danger">*</span>
                      </label>
                      <Select required value={field.value ?? ''} onValueChange={field.onChange}>
                        <SelectTrigger
                          id="shop-category"
                          ref={field.ref}
                          aria-invalid={fieldState.invalid}
                          aria-describedby={fieldState.invalid ? 'category-error' : undefined}
                        >
                          <SelectValue placeholder={t('choose')} />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map((key) => (
                            <SelectItem key={key} className="min-h-control" value={key}>
                              {categoryLabel(key)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {fieldState.invalid && (
                        <p
                          role="alert"
                          id="category-error"
                          className="text-xs font-medium text-danger"
                        >
                          {t('categoryRequired')}
                        </p>
                      )}
                    </div>
                  )}
                />
              </div>

              <Products />
              <Field name="description" />
            </WorkspaceCard>

            <WorkspaceCard contentClassName="space-y-4 p-5 sm:p-6 @container">
              <div className="flex items-center justify-between gap-2 border-b border-border-card pb-3">
                <h2 className="flex items-center gap-2 text-base font-semibold text-text-primary">
                  <Phone size={17} className="text-[var(--color-suite)]" aria-hidden />
                  {t('contact')}
                </h2>
                <span className="text-xs font-medium text-text-secondary">{t('optional')}</span>
              </div>
              <div className="grid gap-4 @lg:grid-cols-2">
                {contacts.map((key) => (
                  <Field key={key} name={key} />
                ))}
              </div>
            </WorkspaceCard>

            <WorkspaceCard contentClassName="space-y-4 p-5 sm:p-6 @container">
              <div className="flex items-center justify-between gap-2 border-b border-border-card pb-3">
                <h2 className="flex items-center gap-2 text-base font-semibold text-text-primary">
                  <Globe size={17} className="text-[var(--color-suite)]" aria-hidden />
                  {t('social')}
                </h2>
                <span className="text-xs font-medium text-text-secondary">{t('optional')}</span>
              </div>
              <div className="grid gap-4 @lg:grid-cols-2">
                {platforms.map((key) => (
                  <Field key={key} name={key} />
                ))}
              </div>
            </WorkspaceCard>
          </fieldset>

          <div className="sticky bottom-0 flex items-center justify-end gap-2 border-t border-border-card bg-surface-shell pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] md:hidden">
            {actions}
          </div>
        </form>
      </FormProvider>

      <ConfirmDialog
        open={cancel || blocker.state === 'blocked'}
        onOpenChange={(open) => {
          if (!open) keepEditing()
        }}
        title={t('discard')}
        confirmLabel={t('leave')}
        cancelLabel={t('stay')}
        loading={isSubmitting}
        destructive
        onConfirm={() => (blocker.state === 'blocked' ? blocker.proceed() : onExit(false))}
      />
    </>
  )
}
