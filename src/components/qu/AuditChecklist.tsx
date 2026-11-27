import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import IconBase from '@/components/ui/IconBase'
import { NcStatusPill, RESULT_ICON } from './StatusPill'
import { ncById } from '@/data/query'
import type { AuditResult, Audit, Nc } from '@/data/types'

const OPTIONS: AuditResult[] = ['conforme', 'nao-conforme', 'observacao', 'na']

const OPTION_CLASS: Record<AuditResult, string> = {
  pendente: '',
  conforme: 'border-success-500 bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-500',
  'nao-conforme': 'border-error-500 bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500',
  observacao: 'border-warning-500 bg-warning-50 text-warning-700 dark:bg-warning-500/15 dark:text-warning-500',
  na: 'border-gray-400 bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
}

interface Props {
  audit: Audit
  ncs: Nc[]
  onSetResult: (itemId: number, result: AuditResult, note: string) => void
  readOnly?: boolean
}

/**
 * Checklist da auditoria. Marcar um item como **não conforme abre uma NC
 * vinculada** na hora, e a NC guarda o caminho de volta para a auditoria.
 */
export default function AuditChecklist({ audit, ncs, onSetResult, readOnly = false }: Props) {
  const { t } = useTranslation()

  return (
    <ul className="space-y-3">
      {audit.items.map((item) => {
        const linked = item.ncId === null ? undefined : ncById(ncs, item.ncId)
        return (
          <li
            key={item.id}
            className={`rounded-xl border p-4 ${
              item.result === 'nao-conforme' ? 'border-error-200 dark:border-error-500/30' : 'border-themed'
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <span className="inline-flex items-center gap-1.5 rounded-md bg-gray-100 px-2 py-0.5 text-[11px] font-semibold text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                  <IconBase name="book" size={11} />
                  {item.requirement}
                </span>
                <p className="mt-2 text-sm font-medium text-heading">{item.question}</p>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {OPTIONS.map((option) => {
                const active = item.result === option
                return (
                  <button
                    key={option}
                    type="button"
                    disabled={readOnly}
                    aria-pressed={active}
                    onClick={() => onSetResult(item.id, option, item.note)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-60 ${
                      active ? OPTION_CLASS[option] : 'border-themed text-muted hover:text-heading'
                    }`}
                  >
                    <IconBase name={RESULT_ICON[option]} size={13} strokeWidth={2.2} />
                    {t('auditResults.' + option)}
                  </button>
                )
              })}
            </div>

            <div className="mt-3">
              <label className="mb-1.5 block text-xs font-medium text-muted" htmlFor={'item-note-' + item.id}>
                {t('audits.itemNote')}
              </label>
              <textarea
                id={'item-note-' + item.id}
                rows={2}
                disabled={readOnly}
                value={item.note}
                onChange={(e) => onSetResult(item.id, item.result, e.target.value)}
                placeholder={t('audits.itemNotePlaceholder')}
                className="focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body placeholder:text-muted disabled:cursor-not-allowed disabled:opacity-60"
              />
            </div>

            {linked && (
              <Link
                to={'/app/nao-conformidades/' + linked.id}
                className="mt-3 flex flex-wrap items-center gap-2 rounded-lg border border-dashed border-error-300 bg-error-50/60 px-3 py-2 text-xs transition hover:border-error-500 dark:border-error-500/40 dark:bg-error-500/10"
              >
                <IconBase name="link" size={13} className="text-error-500" />
                <span className="font-semibold text-error-600 dark:text-error-500">{linked.code}</span>
                <span className="min-w-0 flex-1 truncate text-muted">{linked.title}</span>
                <NcStatusPill status={linked.status} />
              </Link>
            )}
          </li>
        )
      })}
    </ul>
  )
}
