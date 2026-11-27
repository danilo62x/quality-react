import IconBase from '@/components/ui/IconBase'

type Accent = 'brand' | 'success' | 'warning' | 'error' | 'info'

interface Props {
  title: string
  value: string | number
  icon: string
  accent?: Accent
  hint?: string
  trend?: 'up' | 'down'
  trendValue?: string
}

const BG_MAP: Record<Accent, string> = {
  brand: 'bg-brand-50 dark:bg-brand-500/15',
  success: 'bg-success-50 dark:bg-success-500/15',
  warning: 'bg-warning-50 dark:bg-warning-500/15',
  error: 'bg-error-50 dark:bg-error-500/15',
  info: 'bg-blue-light-50 dark:bg-blue-light-500/15',
}

const COLOR_MAP: Record<Accent, string> = {
  brand: 'text-brand-500',
  success: 'text-success-600',
  warning: 'text-warning-600',
  error: 'text-error-500',
  info: 'text-blue-light-500',
}

export default function KpiCard({ title, value, icon, accent = 'brand', hint, trend, trendValue }: Props) {
  return (
    <div className="surface-card rounded-2xl border border-themed p-5 shadow-theme-sm md:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${BG_MAP[accent]}`}>
          <IconBase name={icon} size={22} className={COLOR_MAP[accent]} />
        </div>
        {trend && (
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${
              trend === 'up'
                ? 'bg-success-50 text-success-600 dark:bg-success-500/15 dark:text-success-500'
                : 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500'
            }`}
          >
            <IconBase name={trend === 'up' ? 'arrow-up' : 'arrow-down'} size={12} strokeWidth={2.5} />
            {trendValue}
          </span>
        )}
      </div>
      <div className="mt-5 min-w-0">
        <span className="text-sm text-muted">{title}</span>
        <h4 className="mt-2 text-title-sm font-bold break-words text-heading">{value}</h4>
        {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
      </div>
    </div>
  )
}
