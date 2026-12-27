import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader } from '@/shared/components/ui/card'
import { Input } from '@/shared/components/ui/input'
import { isApiError } from '@/shared/api/api-error'
import { useLogin } from '../hooks/use-session'
import { loginSchema, type LoginFormValues } from '../schemas/auth.schema'

export function LoginForm() {
  const { t } = useTranslation('auth')
  const loginMutation = useLogin()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  const onSubmit = (values: LoginFormValues) => {
    loginMutation.mutate(values)
  }

  return (
    <Card className="w-full max-w-md rounded-ds-xl">
      <CardHeader className="space-y-1.5 pb-4">
        <h1 className="type-page">{t('loginTitle')}</h1>
        <CardDescription>{t('loginSubtitle')}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <label
              htmlFor="login-email"
              className="block text-sm font-medium text-[var(--color-label)]"
            >
              {t('email')} <span className="text-danger">*</span>
            </label>
            <Input
              id="login-email"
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
              htmlFor="login-password"
              className="block text-sm font-medium text-[var(--color-label)]"
            >
              {t('password')} <span className="text-danger">*</span>
            </label>
            <Input
              id="login-password"
              type="password"
              autoComplete="current-password"
              {...register('password')}
              aria-invalid={Boolean(errors.password)}
            />
            {errors.password ? (
              <p role="alert" className="text-caption text-danger">
                {errors.password.message}
              </p>
            ) : null}
          </div>

          {loginMutation.isError ? (
            <p
              role="alert"
              className="rounded-ds-md border border-danger/30 bg-[var(--color-danger-soft)] px-3 py-2 text-sm text-danger"
            >
              {isApiError(loginMutation.error)
                ? loginMutation.error.message
                : 'Unable to sign in. Please try again.'}
            </p>
          ) : null}

          <Button type="submit" className="w-full" disabled={loginMutation.isPending}>
            {t('signIn')}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
