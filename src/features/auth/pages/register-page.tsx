import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Button } from '@/shared/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader } from '@/shared/components/ui/card'
import { Input } from '@/shared/components/ui/input'
import { isApiError } from '@/shared/api/api-error'
import { useRegister } from '../hooks/use-session'
import { registerSchema, type RegisterFormValues } from '../schemas/auth.schema'

export function RegisterPage() {
  const { t } = useTranslation('auth')
  const registerMutation = useRegister()

  useEffect(() => {
    document.title = `${t('createAccount')} · Ordexa`
  }, [t])

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '' },
  })

  return (
    <Card className="w-full max-w-md rounded-ds-xl">
      <CardHeader className="space-y-1.5 pb-4">
        <h1 className="type-page">{t('registerTitle')}</h1>
        <CardDescription>{t('registerSubtitle')}</CardDescription>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={handleSubmit((values) => registerMutation.mutate(values))}
          className="space-y-4"
          noValidate
        >
          <div className="space-y-1.5">
            <label
              htmlFor="register-name"
              className="block text-sm font-medium text-[var(--color-label)]"
            >
              {t('name')} <span className="text-danger">*</span>
            </label>
            <Input
              id="register-name"
              type="text"
              autoComplete="name"
              {...register('name')}
              aria-invalid={Boolean(errors.name)}
            />
            {errors.name ? (
              <p role="alert" className="text-caption text-danger">
                {errors.name.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="register-email"
              className="block text-sm font-medium text-[var(--color-label)]"
            >
              {t('email')} <span className="text-danger">*</span>
            </label>
            <Input
              id="register-email"
              type="email"
              autoComplete="email"
              {...register('email')}
              aria-invalid={Boolean(errors.email)}
            />
            {errors.email ? (
              <p role="alert" className="text-caption text-danger">
                {errors.email.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="register-password"
              className="block text-sm font-medium text-[var(--color-label)]"
            >
              {t('password')} <span className="text-danger">*</span>
            </label>
            <Input
              id="register-password"
              type="password"
              autoComplete="new-password"
              {...register('password')}
              aria-invalid={Boolean(errors.password)}
            />
            {errors.password ? (
              <p role="alert" className="text-caption text-danger">
                {errors.password.message}
              </p>
            ) : null}
          </div>

          {registerMutation.isError ? (
            <p
              role="alert"
              className="rounded-ds-md border border-danger/30 bg-[var(--color-danger-soft)] px-3 py-2 text-sm text-danger"
            >
              {isApiError(registerMutation.error)
                ? registerMutation.error.message
                : 'Unable to create account. Please try again.'}
            </p>
          ) : null}

          <Button type="submit" className="w-full" disabled={registerMutation.isPending}>
            {t('createAccount')}
          </Button>

          <div className="border-t border-border-card pt-3 text-sm text-[var(--color-muted-text)]">
            <Link
              to="/login"
              className="font-medium text-[var(--color-suite-hover)] underline underline-offset-4 hover:text-text-primary"
            >
              {t('signIn')}
            </Link>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
