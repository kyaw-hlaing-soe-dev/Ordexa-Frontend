import { cn } from '@/shared/lib/utils'

export function LoadingSkeleton({ rows = 4, className }: { rows?: number; className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'space-y-3 rounded-ds-lg border border-border-card bg-surface p-panel shadow-panel',
        className,
      )}
    >
      <div className="h-5 w-40 rounded-ds-sm bg-surface-shell motion-safe:animate-pulse" />
      <div className="space-y-2.5">
        {Array.from({ length: rows }).map((_, i) => (
          <div
            key={i}
            className="h-10 w-full rounded-ds-md bg-surface-shell motion-safe:animate-pulse"
          />
        ))}
      </div>
    </div>
  )
}
