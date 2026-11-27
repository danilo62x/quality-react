import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import PageHeader from '@/components/app/PageHeader'
import EmptyState from '@/components/ui/EmptyState'
import IconBase from '@/components/ui/IconBase'
import Avatar from '@/components/ui/Avatar'
import { FilterSelect } from '@/components/ui/FilterBar'
import KpiCard from '@/components/qu/KpiCard'
import TrainingMatrix from '@/components/qu/TrainingMatrix'
import { TrainingStatePill } from '@/components/qu/StatusPill'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useQmsStore } from '@/stores/qms'
import { useUiStore } from '@/stores/ui'
import {
  personTrainingRows,
  roleById,
  trainingById,
  trainingTally,
} from '@/data/query'
import { formatDate } from '@/lib/format'
import type { TrainingState } from '@/data/query'

const FOCUS: TrainingState[] = ['vencido', 'pendente', 'a-vencer', 'em-dia']

export default function TrainingsPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('trainings.pageTitle'))

  const people = useQmsStore((s) => s.people)
  const roles = useQmsStore((s) => s.roles)
  const trainings = useQmsStore((s) => s.trainings)
  const registerTraining = useQmsStore((s) => s.registerTraining)
  const notifySuccess = useUiStore((s) => s.notifySuccess)

  const now = useMemo(() => new Date(), [])
  const [focus, setFocus] = useState<TrainingState | 'todos'>('vencido')
  const [roleFilter, setRoleFilter] = useState<number | 'todos'>('todos')

  const tally = useMemo(() => trainingTally(people, trainings, now), [people, trainings, now])

  // Uma linha por pessoa e treinamento exigido, filtrada pela situação escolhida.
  const rows = useMemo(() => {
    const out: { personId: number; trainingId: number; state: TrainingState; expiresAt: string | null; doneAt: string | null }[] = []
    for (const row of personTrainingRows(people, trainings, now)) {
      if (roleFilter !== 'todos' && row.person.roleId !== roleFilter) continue
      for (const cell of row.cells) {
        if (focus !== 'todos' && cell.state !== focus) continue
        out.push({
          personId: row.person.id,
          trainingId: cell.trainingId,
          state: cell.state,
          expiresAt: cell.expiresAt,
          doneAt: cell.doneAt,
        })
      }
    }
    const order: Record<TrainingState, number> = { vencido: 0, pendente: 1, 'a-vencer': 2, 'em-dia': 3 }
    return out.sort((a, b) => order[a.state] - order[b.state] || (a.expiresAt ?? '').localeCompare(b.expiresAt ?? ''))
  }, [people, trainings, now, focus, roleFilter])

  return (
    <>
      <PageHeader
        title={t('trainings.pageTitle')}
        subtitle={t('trainings.pageSubtitle')}
        crumbs={[{ label: t('brand'), href: '/app', icon: 'shield-check' }, { label: t('trainings.pageTitle') }]}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard title={t('trainingStates.em-dia')} value={tally.emDia} icon="check-circle" accent="success" />
        <KpiCard title={t('trainingStates.a-vencer')} value={tally.aVencer} icon="clock" accent="warning" />
        <KpiCard
          title={t('trainingStates.vencido')}
          value={tally.vencido}
          icon="alert-triangle"
          accent={tally.vencido > 0 ? 'error' : 'success'}
        />
        <KpiCard
          title={t('trainingStates.pendente')}
          value={tally.pendente}
          icon="user-x"
          accent="brand"
          hint={t('trainings.pendingHint')}
        />
      </div>

      <section className="mt-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-heading">{t('trainings.matrixTitle')}</h2>
            <p className="mt-0.5 text-xs text-muted">{t('trainings.matrixHint')}</p>
          </div>
          <span className="text-xs text-muted">{t('trainings.scrollHint')}</span>
        </div>
        <TrainingMatrix roles={roles} trainings={trainings} people={people} now={now} />
      </section>

      <section className="mt-8">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-heading">{t('trainings.listTitle')}</h2>
            <p className="mt-0.5 text-xs text-muted">{t('trainings.listHint')}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <FilterSelect
              label={t('trainings.role')}
              value={String(roleFilter)}
              onChange={(v) => setRoleFilter(v === 'todos' ? 'todos' : Number(v))}
            >
              <option value="todos">{t('common.all')}</option>
              {roles.map((r) => (
                <option key={r.id} value={String(r.id)}>
                  {r.name}
                </option>
              ))}
            </FilterSelect>
            <FilterSelect
              label={t('common.status')}
              value={focus}
              onChange={(v) => setFocus(v as TrainingState | 'todos')}
            >
              <option value="todos">{t('common.all')}</option>
              {FOCUS.map((s) => (
                <option key={s} value={s}>
                  {t('trainingStates.' + s)}
                </option>
              ))}
            </FilterSelect>
          </div>
        </div>

        {rows.length === 0 ? (
          <div className="surface-card rounded-2xl border">
            <EmptyState
              icon="graduation"
              title={t('trainings.emptyTitle')}
              description={t('trainings.emptyDesc')}
              action={
                <button
                  type="button"
                  onClick={() => {
                    setFocus('todos')
                    setRoleFilter('todos')
                  }}
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white"
                >
                  {t('common.clearFilters')}
                </button>
              }
            />
          </div>
        ) : (
          <div className="surface-card overflow-hidden rounded-2xl border">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead>
                  <tr className="border-b border-themed text-xs text-muted uppercase">
                    <th className="px-5 py-3 font-medium">{t('trainings.person')}</th>
                    <th className="px-5 py-3 font-medium">{t('trainings.training')}</th>
                    <th className="px-5 py-3 font-medium">{t('trainings.doneAt')}</th>
                    <th className="px-5 py-3 font-medium">{t('trainings.expiresAt')}</th>
                    <th className="px-5 py-3 font-medium">{t('common.status')}</th>
                    <th className="px-5 py-3 text-right font-medium">{t('common.actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.slice(0, 40).map((row) => {
                    const person = people.find((p) => p.id === row.personId)
                    const training = trainingById(trainings, row.trainingId)
                    if (!person || !training) return null
                    return (
                      <tr
                        key={row.personId + '-' + row.trainingId}
                        className="border-b border-themed last:border-0 hover:bg-gray-50 dark:hover:bg-white/5"
                      >
                        <td className="px-5 py-3">
                          <span className="flex items-center gap-2.5">
                            <Avatar src={person.avatar} name={person.name} size="sm" />
                            <span className="min-w-0">
                              <span className="block truncate text-sm font-medium text-heading">{person.name}</span>
                              <span className="block truncate text-xs text-muted">
                                {roleById(roles, person.roleId)?.name ?? '—'}
                              </span>
                            </span>
                          </span>
                        </td>
                        <td className="px-5 py-3">
                          <span className="block max-w-xs text-sm text-body">{training.name}</span>
                          <span className="mt-0.5 block text-xs text-muted">
                            {t('trainings.validity', { count: training.validMonths })}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-muted">
                          {row.doneAt ? formatDate(row.doneAt, i18n.language) : '—'}
                        </td>
                        <td className="px-5 py-3 text-muted">
                          {row.expiresAt ? formatDate(row.expiresAt, i18n.language) : '—'}
                        </td>
                        <td className="px-5 py-3">
                          <TrainingStatePill state={row.state} />
                        </td>
                        <td className="px-5 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              registerTraining(person.id, training.id, new Date().toISOString())
                              notifySuccess(t('trainings.registered', { name: person.name }))
                            }}
                            className="focus-ring inline-flex h-9 items-center gap-1.5 rounded-lg border border-themed px-3 text-xs font-medium text-body transition hover:text-heading"
                          >
                            <IconBase name="graduation" size={13} />
                            {row.state === 'pendente' ? t('trainings.register') : t('trainings.renew')}
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            {rows.length > 40 && (
              <p className="border-t border-themed px-5 py-3 text-xs text-muted">
                {t('trainings.moreRows', { count: rows.length - 40 })}
              </p>
            )}
          </div>
        )}
      </section>
    </>
  )
}
