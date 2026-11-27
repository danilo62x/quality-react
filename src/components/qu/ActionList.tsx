import { useTranslation } from 'react-i18next'
import Avatar from '@/components/ui/Avatar'
import EmptyState from '@/components/ui/EmptyState'
import IconBase from '@/components/ui/IconBase'
import { ActionKindBadge, LateBadge } from './StatusPill'
import { actionLateDays, daysUntil, isActionLate, personById } from '@/data/query'
import { formatDate } from '@/lib/format'
import type { Action, Nc, Person } from '@/data/types'

interface Props {
  nc: Nc
  people: Person[]
  /** Âncora de "agora": resolvida uma vez pela página e passada adiante. */
  now: Date
  onComplete: (action: Action) => void
  onReopen: (action: Action) => void
  onRemove: (action: Action) => void
  onAdd: () => void
}

/**
 * Plano de ação. O atraso é derivado do prazo com a data de hoje — nenhum
 * campo `atrasada` é gravado em lugar nenhum.
 */
export default function ActionList({ nc, people, now, onComplete, onReopen, onRemove, onAdd }: Props) {
  const { t, i18n } = useTranslation()

  const addButton = (
    <button
      type="button"
      onClick={onAdd}
      className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
    >
      <IconBase name="plus" size={16} />
      {t('actions.add')}
    </button>
  )

  if (nc.actions.length === 0) {
    return (
      <div className="surface-card rounded-2xl border border-themed">
        <EmptyState
          icon="clipboard-list"
          title={t('actions.emptyTitle')}
          description={t('actions.emptyDesc')}
          action={addButton}
        />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          {t('actions.summary', { count: nc.actions.filter((a) => a.doneAt !== null).length })}
          {' · '}
          {t('actions.total', { count: nc.actions.length })}
        </p>
        {addButton}
      </div>

      <ul className="space-y-3">
        {nc.actions.map((action) => {
          const owner = personById(people, action.ownerId)
          const late = isActionLate(action, now)
          const lateDays = actionLateDays(action, now)
          const left = daysUntil(action.dueAt, now)
          const done = action.doneAt !== null
          return (
            <li
              key={action.id}
              className={`surface-card rounded-2xl border p-4 ${
                late ? 'border-error-200 dark:border-error-500/30' : 'border-themed'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <span
                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      done
                        ? 'bg-success-50 text-success-600 dark:bg-success-500/15'
                        : late
                          ? 'bg-error-50 text-error-500 dark:bg-error-500/15'
                          : 'bg-brand-50 text-brand-500 dark:bg-brand-500/15'
                    }`}
                  >
                    <IconBase name={done ? 'check-circle' : late ? 'alert-triangle' : 'clock'} size={18} />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <ActionKindBadge kind={action.kind} />
                      {late && <LateBadge days={lateDays} />}
                    </div>
                    <p className={`mt-2 text-sm ${done ? 'text-muted line-through' : 'font-medium text-heading'}`}>
                      {action.what}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                      <span className="inline-flex items-center gap-1.5">
                        <Avatar src={owner?.avatar} name={owner?.name} size="xs" />
                        {owner?.name ?? '—'}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <IconBase name="calendar" size={13} />
                        {t('actions.dueOn', { date: formatDate(action.dueAt, i18n.language) })}
                      </span>
                      {done ? (
                        <span className="inline-flex items-center gap-1.5 text-success-600">
                          <IconBase name="check" size={13} />
                          {t('actions.doneOn', { date: formatDate(action.doneAt as string, i18n.language) })}
                        </span>
                      ) : late ? null : (
                        <span className="inline-flex items-center gap-1.5">
                          <IconBase name="clock" size={13} />
                          {left === 0 ? t('actions.dueToday') : t('actions.daysLeft', { count: left })}
                        </span>
                      )}
                    </div>
                    {done && action.evidence && (
                      <p className="mt-2 rounded-lg border border-dashed border-themed px-3 py-2 text-xs text-muted">
                        <span className="font-medium text-body">{t('actions.evidence')}: </span>
                        {action.evidence}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {done ? (
                    <button
                      type="button"
                      onClick={() => onReopen(action)}
                      className="focus-ring inline-flex h-9 items-center gap-1.5 rounded-lg border border-themed px-3 text-xs font-medium text-body transition hover:text-heading"
                    >
                      <IconBase name="refresh-cw" size={14} />
                      {t('actions.reopen')}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onComplete(action)}
                      className="focus-ring inline-flex h-9 items-center gap-1.5 rounded-lg bg-success-500 px-3 text-xs font-medium text-white transition hover:bg-success-600"
                    >
                      <IconBase name="check" size={14} />
                      {t('actions.complete')}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onRemove(action)}
                    aria-label={t('common.delete')}
                    className="focus-ring flex h-9 w-9 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-error-500"
                  >
                    <IconBase name="trash" size={14} />
                  </button>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
