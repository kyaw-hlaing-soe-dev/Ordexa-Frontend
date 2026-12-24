import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useForm, Controller } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectGroup,
  SelectItem,
} from '@/shared/components/ui/select'
import {
  Dialog,
  DialogTrigger,
  DialogTitle,
  DialogContent,
  DialogDescription,
} from '@/shared/components/ui/dialog'
import type { Inventory } from '../types/inventory.types'

export type Update = (change: (draft: Inventory) => void) => string | undefined
type Field = {
  key: string
  initial?: string
  min?: number
  optional?: boolean
  options?: string[]
  labels?: string[]
}
export function Choice({
  label,
  value,
  options,
  labels,
  onChange,
}: {
  label: string
  value: string
  options: string[]
  labels?: string[]
  onChange: (s: string) => void
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger aria-label={label}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {options.map((o, i) => (
            <SelectItem value={o} key={o}>
              {labels?.[i] ?? o}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}
export function ProductForm({
  action,
  fields,
  update,
  apply,
  children,
  primary = false,
}: {
  action: string
  fields: Field[]
  update: Update
  apply: (draft: Inventory, values: Record<string, string>) => void
  children?: ReactNode
  primary?: boolean
}) {
  const { t } = useTranslation('products')
  const [open, setOpen] = useState(false)
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<Record<string, string>>()
  const [error, setError] = useState('')
  function submit(raw: Record<string, string>) {
    const result = z.record(z.string(), z.string().trim()).safeParse(raw)
    if (!result.success) return setError('invalid')
    const values = result.data
    for (const f of fields) {
      const v = values[f.key]
      if (!v && !f.optional) return setError('invalid')
      if (
        f.min !== undefined &&
        !z.coerce.number().int().min(f.min).max(1000000000).safeParse(v).success
      )
        return setError('invalid')
    }
    try {
      const issue = update((draft) => apply(draft, values))
      if (issue) setError(issue)
      else setOpen(false)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'invalid')
    }
  }
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next) {
          reset(Object.fromEntries(fields.map((f) => [f.key, f.initial ?? f.options?.[0] ?? ''])))
          setError('')
        }
        setOpen(next)
      }}
    >
      <DialogTrigger asChild>
        <Button variant={primary ? 'default' : 'outline'} size={primary ? 'default' : 'sm'}>
          {t(action)}
        </Button>
      </DialogTrigger>
      <DialogContent closeLabel={t('close')}>
        <DialogTitle>{t(action)}</DialogTitle>
        <DialogDescription>{t('demo')}</DialogDescription>
        {children}
        <form className="grid min-w-0 gap-4" onSubmit={handleSubmit(submit)}>
          <div className="grid gap-3 sm:grid-cols-2">
            {fields.map((f) => (
              <div key={f.key} className="flex min-w-0 flex-col gap-1">
                <label className="text-sm font-semibold" htmlFor={f.options ? undefined : f.key}>
                  {t(f.key)} {f.optional ? t('optional') : ''}
                </label>
                {f.options ? (
                  <Controller
                    control={control}
                    name={f.key}
                    render={({ field }) => (
                      <Choice
                        label={t(f.key)}
                        options={f.options!}
                        labels={f.labels}
                        value={field.value}
                        onChange={field.onChange}
                      />
                    )}
                  />
                ) : (
                  <Input
                    id={f.key}
                    required={!f.optional}
                    type={f.min !== undefined ? 'number' : f.key === 'expiry' ? 'date' : 'text'}
                    min={f.min}
                    maxLength={f.key === 'serial' ? 4000 : 80}
                    {...register(f.key)}
                  />
                )}
              </div>
            ))}
          </div>
          {error && (
            <p role="alert" className="text-danger">
              {t(error)}
            </p>
          )}
          <Button disabled={isSubmitting} type="submit">
            {t(action)}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
