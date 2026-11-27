import { useTranslation } from 'react-i18next'
import IconBase from '@/components/ui/IconBase'
import { TRAINING_CELL_CLASS, TRAINING_ICON } from './StatusPill'
import { cellState, matrixCell, peopleOfRole } from '@/data/query'
import type { Person, Role, Training } from '@/data/types'

interface Props {
  roles: Role[]
  trainings: Training[]
  people: Person[]
  now: Date
  onSelect?: (roleId: number, trainingId: number) => void
}

/**
 * Matriz cargo × treinamento. A tabela é larga de propósito: ela rola dentro
 * do próprio contêiner, sem empurrar a página no celular.
 */
export default function TrainingMatrix({ roles, trainings, people, now, onSelect }: Props) {
  const { t } = useTranslation()

  return (
    <div className="surface-card overflow-hidden rounded-2xl border border-themed">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-themed">
              <th className="sticky left-0 z-10 px-4 py-3 text-xs font-semibold text-muted uppercase" style={{ backgroundColor: 'var(--tx-card-bg)' }}>
                {t('trainings.role')}
              </th>
              {trainings.map((training) => (
                <th key={training.id} className="px-3 py-3 align-bottom">
                  <span className="block max-w-[7.5rem] text-xs leading-tight font-medium text-muted">
                    {training.name}
                  </span>
                  <span className="mt-1 block text-[11px] text-muted opacity-70">
                    {t('trainings.validity', { count: training.validMonths })}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {roles.map((role) => {
              const headcount = peopleOfRole(people, role.id).length
              return (
                <tr key={role.id} className="border-b border-themed last:border-0">
                  <th
                    scope="row"
                    className="sticky left-0 z-10 px-4 py-3 text-left align-top"
                    style={{ backgroundColor: 'var(--tx-card-bg)' }}
                  >
                    <span className="block text-sm font-medium text-heading">{role.name}</span>
                    <span className="mt-0.5 block text-xs text-muted">
                      {t('trainings.headcount', { count: headcount })}
                    </span>
                  </th>
                  {trainings.map((training) => {
                    const cell = matrixCell(people, training, role.id, now)
                    const state = cellState(cell)
                    if (!cell.required) {
                      return (
                        <td key={training.id} className="px-3 py-3 text-center align-middle">
                          <span className="text-xs text-muted opacity-50" title={t('trainings.notRequired')}>
                            —
                          </span>
                        </td>
                      )
                    }
                    const label = state ? t('trainingStates.' + state) : ''
                    return (
                      <td key={training.id} className="px-3 py-3 align-middle">
                        <button
                          type="button"
                          disabled={!onSelect}
                          onClick={() => onSelect?.(role.id, training.id)}
                          title={
                            label +
                            ' · ' +
                            t('trainings.cellTitle', {
                              ok: cell.emDia,
                              warn: cell.aVencer,
                              late: cell.vencido,
                              missing: cell.pendente,
                            })
                          }
                          className={`flex w-full flex-col items-center gap-0.5 rounded-lg px-2 py-2 text-xs font-medium transition disabled:cursor-default ${
                            state ? TRAINING_CELL_CLASS[state] : ''
                          } ${onSelect ? 'hover:opacity-80' : ''}`}
                        >
                          <span className="flex items-center gap-1">
                            {state && <IconBase name={TRAINING_ICON[state]} size={12} strokeWidth={2.2} />}
                            {cell.emDia}/{cell.total}
                          </span>
                          {(cell.vencido > 0 || cell.pendente > 0) && (
                            <span className="text-[10px] opacity-80">
                              {cell.vencido > 0
                                ? t('trainings.expiredShort', { count: cell.vencido })
                                : t('trainings.missingShort', { count: cell.pendente })}
                            </span>
                          )}
                        </button>
                      </td>
                    )
                  })}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-themed px-4 py-3 text-xs text-muted">
        <span className="font-medium text-body">{t('trainings.legend')}</span>
        {(['em-dia', 'a-vencer', 'vencido', 'pendente'] as const).map((state) => (
          <span key={state} className="inline-flex items-center gap-1.5">
            <span className={`flex h-5 w-5 items-center justify-center rounded ${TRAINING_CELL_CLASS[state]}`}>
              <IconBase name={TRAINING_ICON[state]} size={11} strokeWidth={2.2} />
            </span>
            {t('trainingStates.' + state)}
          </span>
        ))}
      </div>
    </div>
  )
}
