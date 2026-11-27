import { useTranslation } from 'react-i18next'
import IconBase from '@/components/ui/IconBase'
import { NC_STATUS_ICON } from './StatusPill'
import { NC_FLOW, ncNeed, ncStep } from '@/data/query'
import type { Nc } from '@/data/types'

interface Props {
  nc: Nc
}

/**
 * A trilha do tratamento. Não existe seletor de situação nesta tela: a etapa
 * atual é consequência do que já foi preenchido, e o rodapé diz exatamente o
 * que falta para andar.
 */
export default function NcTrail({ nc }: Props) {
  const { t } = useTranslation()
  const current = ncStep(nc.status)
  const need = ncNeed(nc)

  const needText =
    need.key === 'finishActions'
      ? t('trail.need.finishActions', { count: need.count })
      : t('trail.need.' + need.key)

  return (
    <div className="surface-card rounded-2xl border border-themed p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-heading">{t('trail.title')}</h3>
        <span className="text-xs text-muted">{t('trail.derived')}</span>
      </div>

      <ol className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-0">
        {NC_FLOW.map((status, index) => {
          const done = index < current
          const active = index === current
          const circle = done
            ? 'bg-success-500 text-white'
            : active
              ? 'bg-brand-500 text-white'
              : 'bg-gray-100 text-gray-400 dark:bg-gray-800 dark:text-gray-500'
          return (
            <li key={status} className="flex min-w-0 flex-1 items-center gap-3 sm:flex-col sm:items-center sm:gap-0">
              <div className="flex w-full items-center gap-3 sm:gap-0">
                <span className="hidden h-0.5 flex-1 sm:block" style={{ opacity: index === 0 ? 0 : 1, background: index <= current ? 'var(--color-success-300)' : 'var(--tx-border)' }} />
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${circle}`}>
                  <IconBase name={done ? 'check' : NC_STATUS_ICON[status]} size={16} strokeWidth={2.2} />
                </span>
                <span
                  className="hidden h-0.5 flex-1 sm:block"
                  style={{
                    opacity: index === NC_FLOW.length - 1 ? 0 : 1,
                    background: index < current ? 'var(--color-success-300)' : 'var(--tx-border)',
                  }}
                />
                <span className={`text-sm sm:hidden ${active ? 'font-semibold text-heading' : 'text-muted'}`}>
                  {t('ncStatuses.' + status)}
                </span>
              </div>
              <span
                className={`mt-2 hidden text-center text-xs sm:block ${active ? 'font-semibold text-heading' : 'text-muted'}`}
              >
                {t('ncStatuses.' + status)}
              </span>
            </li>
          )
        })}
      </ol>

      <div
        className={`mt-5 flex items-start gap-3 rounded-xl border p-4 ${
          need.key === 'done'
            ? 'border-success-200 bg-success-50/70 dark:border-success-500/30 dark:bg-success-500/10'
            : need.key === 'reopened'
              ? 'border-error-200 bg-error-50/70 dark:border-error-500/30 dark:bg-error-500/10'
              : 'border-themed'
        }`}
      >
        <IconBase
          name={need.key === 'done' ? 'check-circle' : need.key === 'reopened' ? 'alert-triangle' : 'info'}
          size={18}
          className={`mt-0.5 shrink-0 ${
            need.key === 'done' ? 'text-success-600' : need.key === 'reopened' ? 'text-error-500' : 'text-brand-500'
          }`}
        />
        <div className="min-w-0">
          <p className="text-sm font-medium text-heading">{t('trail.nextStep')}</p>
          <p className="mt-0.5 text-sm text-muted">{needText}</p>
        </div>
      </div>
    </div>
  )
}
