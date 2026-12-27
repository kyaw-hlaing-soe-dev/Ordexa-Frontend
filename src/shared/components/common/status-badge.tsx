import type { LucideIcon } from 'lucide-react'
import { CircleAlert, CircleCheck, CircleDashed, Clock } from 'lucide-react'
import { Badge, type BadgeProps } from '@/shared/components/ui/badge'

type StatusTone = 'neutral' | 'info' | 'suite' | 'success' | 'warning' | 'danger'

const defaultIcons: Record<StatusTone, LucideIcon> = {
  neutral: CircleDashed,
  info: Clock,
  suite: CircleCheck,
  success: CircleCheck,
  warning: Clock,
  danger: CircleAlert,
}

export function StatusBadge({
  tone = 'neutral',
  icon,
  label,
  className,
}: {
  tone?: StatusTone
  icon?: LucideIcon
  label: string
  className?: string
}) {
  const Icon = icon ?? defaultIcons[tone]
  return (
    <Badge variant={tone as BadgeProps['variant']} className={className}>
      <Icon className="size-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </Badge>
  )
}
