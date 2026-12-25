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
      <CardHeader>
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
              {t('name')}
            </label>
            <Input
              id="register-name"
              type="text"
              autoComplete="name"
              {...register('name')}
              aria-invalid={Boolean(errors.name)}
            />
            {errors.name ? <p className="text-caption text-danger">{errors.name.message}</p> : null}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="register-email"
              className="block text-sm font-medium text-[var(--color-label)]"
            >
              {t('email')}
            </label>
            <Input
              id="register-email"
              type="email"
              autoComplete="email"
              {...register('email')}
              aria-invalid={Boolean(errors.email)}
            />
            {errors.email ? (
              <p className="text-caption text-danger">{errors.email.message}</p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="register-password"
              className="block text-sm font-medium text-[var(--color-label)]"
            >
              {t('password')}
            </label>
            <Input
              id="register-password"
              type="password"
              autoComplete="new-password"
              {...register('password')}
              aria-invalid={Boolean(errors.password)}
            />
            {errors.password ? (
              <p className="text-caption text-danger">{errors.password.message}</p>
            ) : null}
          </div>

          {registerMutation.isError ? (
            <p role="alert" className="text-sm text-[var(--color-danger)]">
              {isApiError(registerMutation.error)
                ? registerMutation.error.message
                : 'Unable to create account. Please try again.'}
            </p>
          ) : null}

          <Button type="submit" className="w-full" disabled={registerMutation.isPending}>
            {t('createAccount')}
          </Button>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-sm text-[var(--color-muted-text)]">
            <Link
              to="/login"
              className="text-brand font-medium underline underline-offset-4 hover:text-brand-hover"
            >
              {t('signIn')}
            </Link>
            <Link
              to="/businesses/demo/dashboard"
              className="text-brand font-medium underline underline-offset-4 hover:text-brand-hover"
            >
              {t('previewDemo')}
            </Link>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
