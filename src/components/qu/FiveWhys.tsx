import { useTranslation } from 'react-i18next'
import IconBase from '@/components/ui/IconBase'
import { CAUSE_ICON } from './StatusPill'
import { causeComplete, filledWhys, nextWhyIndex, whyEnabled } from '@/data/query'
import type { CauseCategory, Nc } from '@/data/types'

const CATEGORIES: CauseCategory[] = ['metodo', 'maquina', 'mao-de-obra', 'material', 'medida', 'meio-ambiente']

interface Props {
  nc: Nc
  onSetWhy: (index: number, text: string) => void
  onSetCause: (category: CauseCategory | null) => void
}

/**
 * Cinco porquês em cadeia: o campo seguinte só abre quando o anterior está
 * respondido, e apagar um deles derruba os de baixo — a cadeia de causa não
 * sobrevive a um elo vazio no meio.
 */
export default function FiveWhys({ nc, onSetWhy, onSetCause }: Props) {
  const { t } = useTranslation()
  const answered = filledWhys(nc).length
  const next = nextWhyIndex(nc.whys)
  const rootCause = answered > 0 ? nc.whys.filter((w) => w.trim() !== '')[answered - 1] : ''

  return (
    <div className="space-y-6">
      <section className="surface-card rounded-2xl border border-themed p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-heading">{t('causeTab.whysTitle')}</h3>
            <p className="mt-0.5 text-xs text-muted">{t('causeTab.whysHint')}</p>
          </div>
          <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
            {t('causeTab.answered', { count: answered })}
          </span>
        </div>

        <ol className="mt-5 space-y-4">
          {nc.whys.map((why, index) => {
            const enabled = whyEnabled(nc.whys, index)
            const isNext = index === next
            return (
              <li key={index} className="flex gap-3">
                <span
                  className={`mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                    why.trim() !== ''
                      ? 'bg-brand-500 text-white'
                      : enabled
                        ? 'bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400'
                        : 'bg-gray-100 text-gray-400 dark:bg-gray-800 dark:text-gray-500'
                  }`}
                >
                  {index + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <label className="mb-1.5 block text-xs font-medium text-muted" htmlFor={'why-' + index}>
                    {t('causeTab.whyLabel', { number: index + 1 })}
                  </label>
                  <textarea
                    id={'why-' + index}
                    rows={2}
                    value={why}
                    disabled={!enabled}
                    placeholder={enabled ? t('causeTab.whyPlaceholder') : t('causeTab.locked')}
                    onChange={(e) => onSetWhy(index, e.target.value)}
                    className={`focus-ring w-full rounded-lg border bg-transparent px-3.5 py-2.5 text-sm text-body placeholder:text-muted ${
                      enabled ? 'border-themed' : 'cursor-not-allowed border-dashed border-themed opacity-60'
                    } ${isNext ? 'border-brand-300 dark:border-brand-500/40' : ''}`}
                  />
                  {!enabled && (
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-muted">
                      <IconBase name="lock" size={12} />
                      {t('causeTab.lockedHint', { number: index })}
                    </p>
                  )}
                </div>
              </li>
            )
          })}
        </ol>

        {answered > 0 && (
          <div className="mt-5 rounded-xl border border-brand-200 bg-brand-50/60 p-4 dark:border-brand-500/30 dark:bg-brand-500/10">
            <p className="flex items-center gap-2 text-xs font-semibold text-brand-600 dark:text-brand-400">
              <IconBase name="lightbulb" size={14} />
              {answered === 5 ? t('causeTab.rootCause') : t('causeTab.partialCause')}
            </p>
            <p className="mt-1 text-sm text-body">{rootCause}</p>
          </div>
        )}
      </section>

      <section className="surface-card rounded-2xl border border-themed p-5">
        <h3 className="text-sm font-semibold text-heading">{t('causeTab.ishikawaTitle')}</h3>
        <p className="mt-0.5 text-xs text-muted">{t('causeTab.ishikawaHint')}</p>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {CATEGORIES.map((category) => {
            const active = nc.causeCategory === category
            return (
              <button
                key={category}
                type="button"
                onClick={() => onSetCause(active ? null : category)}
                aria-pressed={active}
                className={`flex items-center gap-2.5 rounded-xl border px-3 py-3 text-left text-sm font-medium transition ${
                  active
                    ? 'border-brand-500 bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400'
                    : 'border-themed text-body hover:border-brand-300 hover:text-heading'
                }`}
              >
                <IconBase name={CAUSE_ICON[category]} size={18} />
                <span className="min-w-0 truncate">{t('causes.' + category)}</span>
              </button>
            )
          })}
        </div>

        <p className="mt-4 flex items-start gap-2 text-xs text-muted">
          <IconBase name={causeComplete(nc) ? 'check-circle' : 'info'} size={14} className="mt-0.5 shrink-0" />
          {causeComplete(nc) ? t('causeTab.complete') : t('causeTab.incomplete')}
        </p>
      </section>
    </div>
  )
}
