import { useTranslation } from 'react-i18next'
import Badge from '@/components/ui/Badge'
import IconBase from '@/components/ui/IconBase'
import { DocStatusPill, ReviewStatePill } from './StatusPill'
import { docReviewDays, docReviewState, nextReviewAt, personById } from '@/data/query'
import { formatDate } from '@/lib/format'
import type { ControlledDoc, Person, Process } from '@/data/types'

interface Props {
  doc: ControlledDoc
  people: Person[]
  process?: Process
  now: Date
}

/**
 * Ficha do documento: versão vigente, quando a próxima revisão vence (conta de
 * `lastReviewAt + reviewEveryMonths`, nunca um campo gravado) e o histórico
 * das versões substituídas.
 */
export default function DocHistory({ doc, people, process, now }: Props) {
  const { t, i18n } = useTranslation()
  const approver = personById(people, doc.approverId)
  const state = docReviewState(doc, now)
  const left = docReviewDays(doc, now)

  return (
    <div className="space-y-5">
      <section>
        <div className="flex flex-wrap items-center gap-2">
          <DocStatusPill status={doc.status} />
          <Badge color="gray" icon="tag">
            {t('docs.version', { version: doc.version })}
          </Badge>
          {process && (
            <Badge color="brand" icon={process.icon}>
              {process.name}
            </Badge>
          )}
        </div>
        <p className="mt-3 text-sm text-body">{doc.summary}</p>
      </section>

      <section className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-themed px-3 py-2.5">
          <p className="text-xs text-muted">{t('docs.approvedAt')}</p>
          <p className="mt-0.5 text-sm font-medium text-heading">
            {doc.approvedAt ? formatDate(doc.approvedAt, i18n.language) : t('docs.notApproved')}
          </p>
          <p className="mt-0.5 text-xs text-muted">{approver?.name ?? '—'}</p>
        </div>
        <div className="rounded-xl border border-themed px-3 py-2.5">
          <p className="text-xs text-muted">{t('docs.lastReview')}</p>
          <p className="mt-0.5 text-sm font-medium text-heading">{formatDate(doc.lastReviewAt, i18n.language)}</p>
          <p className="mt-0.5 text-xs text-muted">{t('docs.every', { count: doc.reviewEveryMonths })}</p>
        </div>
      </section>

      <section
        className={`rounded-xl border p-4 ${
          state === 'vencido'
            ? 'border-error-200 bg-error-50/70 dark:border-error-500/30 dark:bg-error-500/10'
            : state === 'a-vencer'
              ? 'border-warning-200 bg-warning-50/70 dark:border-warning-500/30 dark:bg-warning-500/10'
              : 'border-themed'
        }`}
      >
        <div className="flex items-start gap-3">
          <IconBase
            name={state === 'vencido' ? 'alert-triangle' : state === 'a-vencer' ? 'clock' : 'check-circle'}
            size={18}
            className={`mt-0.5 shrink-0 ${
              state === 'vencido' ? 'text-error-500' : state === 'a-vencer' ? 'text-warning-600' : 'text-success-600'
            }`}
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-medium text-heading">{t('docs.nextReview')}</p>
              <ReviewStatePill state={state} />
            </div>
            <p className="mt-1 text-sm text-body">{formatDate(nextReviewAt(doc), i18n.language)}</p>
            {doc.status === 'vigente' && (
              <p className="mt-0.5 text-xs text-muted">
                {left < 0 ? t('docs.overdueBy', { count: -left }) : t('docs.dueIn', { count: left })}
              </p>
            )}
          </div>
        </div>
      </section>

      <section>
        <h4 className="text-sm font-semibold text-heading">{t('docs.history')}</h4>
        {doc.history.length === 0 ? (
          <p className="mt-2 rounded-xl border border-dashed border-themed px-3 py-4 text-sm text-muted">
            {t('docs.noHistory')}
          </p>
        ) : (
          <ol className="mt-3 space-y-3">
            {doc.history.map((entry, index) => (
              <li key={entry.version + index} className="flex gap-3">
                <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                  <IconBase name="archive" size={15} />
                </span>
                <div className="min-w-0 flex-1 rounded-xl border border-themed px-3 py-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-heading">
                      {t('docs.version', { version: entry.version })}
                    </span>
                    <Badge color="error" variant="soft">
                      {t('docStatuses.obsoleto')}
                    </Badge>
                    <span className="text-xs text-muted">{formatDate(entry.at, i18n.language)}</span>
                  </div>
                  <p className="mt-1 text-xs text-muted">{entry.note}</p>
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  )
}
