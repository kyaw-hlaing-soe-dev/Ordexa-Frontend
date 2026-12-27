import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useFormContext, useWatch } from 'react-hook-form'
import { Button } from '@/shared/components/ui/button'
import { logoTypes, maxLogoSize, type Profile } from '../schemas/business-profile.schema'
import { Logo } from './business-identity'

async function readLogo(file: File) {
  if (!logoTypes.includes(file.type) || file.size > maxLogoSize) throw new Error('Invalid image')
  const src = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
  const image = new Image()
  image.src = src
  await image.decode()
  return src
}

export function LogoField({ onBusy }: { onBusy: (busy: boolean) => void }) {
  const { t } = useTranslation('business')
  const { control, setValue } = useFormContext<Profile>()
  const [name, logo] = useWatch({ control, name: ['name', 'logo'] })
  const input = useRef<HTMLInputElement>(null)
  const [invalid, setInvalid] = useState(false)
  async function select(file: File) {
    onBusy(true)
    setInvalid(false)
    try {
      setValue('logo', await readLogo(file), { shouldDirty: true })
    } catch {
      setInvalid(true)
    } finally {
      onBusy(false)
    }
  }
  return (
    <div className="flex items-center gap-3">
      <Logo name={name} logo={logo} />
      <div>
        <input
          type="file"
          hidden
          ref={input}
          accept={logoTypes.join(',')}
          onChange={(event) => {
            const file = event.target.files?.[0]
            event.target.value = ''
            if (file) void select(file)
          }}
        />
        <Button type="button" variant="outline" onClick={() => input.current?.click()}>
          {t(logo ? 'change' : 'logo')}
        </Button>
        {logo && (
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              setInvalid(false)
              setValue('logo', '', { shouldDirty: true })
            }}
          >
            {t('removeLogo')}
          </Button>
        )}
        <p className="type-secondary mt-1">{t('file')}</p>
        {invalid && (
          <p role="alert" className="mt-1 text-xs font-medium text-danger">
            {t('invalidLogo')}
          </p>
        )}
      </div>
    </div>
  )
}
