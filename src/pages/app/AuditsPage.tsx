import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import PageHeader from '@/components/app/PageHeader'
import IconBase from '@/components/ui/IconBase'
import Avatar from '@/components/ui/Avatar'
import EmptyState from '@/components/ui/EmptyState'
import KpiCard from '@/components/qu/KpiCard'
import AuditChecklist from '@/components/qu/AuditChecklist'
import { AuditStatePill } from '@/components/qu/StatusPill'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useQmsStore } from '@/stores/qms'
import { useUiStore } from '@/stores/ui'
import {
  auditComplete,
  auditProgress,
  auditState,
  auditTally,
  daysUntil,
  ncsOfAudit,
  personById,
  processById,
} from '@/data/query'
import { formatDate } from '@/lib/format'

export default function AuditsPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('audits.pageTitle'))

  const audits = useQmsStore((s) => s.audits)
  const ncs = useQmsStore((s) => s.ncs)
  const people = useQmsStore((s) => s.people)
  const processes = useQmsStore((s) => s.processes)
  const setAuditItemResult = useQmsStore((s) => s.setAuditItemResult)
  const completeAudit = useQmsStore((s) => s.completeAudit)
  const reopenAudit = useQmsStore((s) => s.reopenAudit)
  const notifySuccess = useUiStore((s) => s.notifySuccess)
  const notifyError = useUiStore((s) => s.notifyError)
  const notifyWarning = useUiStore((s) => s.notifyWarning)

  const now = useMemo(() => new Date(), [])

  const ordered = useMemo(
    () =>
      [...audits].sort((a, b) => {
        const aDone = a.doneAt !== null ? 1 : 0
        const bDone = b.doneAt !== null ? 1 : 0
        if (aDone !== bDone) return aDone - bDone
        return a.plannedFor < b.plannedFor ? -1 : 1
      }),
    [audits]
  )

  const [selectedId, setSelectedId] = useState<number>(() => ordered[0]?.id ?? 0)
  const selected = audits.find((a) => a.id === selectedId) ?? ordered[0]

  const done = audits.filter((a) => a.doneAt !== null).length
  const overdue = audits.filter((a) => auditState(a, now) === 'atrasada').length
  const findings = audits.reduce((sum, a) => sum + auditTally(a).naoConforme, 0)

  return (
    <>
      <PageHeader
        title={t('audits.pageTitle')}
        subtitle={t('audits.pageSubtitle')}
        crumbs={[{ label: t('brand'), href: '/app', icon: 'shield-check' }, { label: t('audits.pageTitle') }]}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard title={t('audits.planned')} value={audits.length} icon="calendar" accent="brand" />
        <KpiCard title={t('audits.done')} value={done} icon="clipboard-check" accent="success" />
        <KpiCard
          title={t('audits.overdue')}
          value={overdue}
          icon="alert-triangle"
          accent={overdue > 0 ? 'error' : 'success'}
        />
        <KpiCard title={t('audits.findings')} value={findings} icon="alert-circle" accent="warning" hint={t('audits.findingsHint')} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <section className="min-w-0 space-y-3 xl:col-span-1">
          <h2 className="text-sm font-semibold text-heading">{t('audits.programme')}</h2>
          {ordered.map((audit) => {
            const state = auditState(audit, now)
            const tally = auditTally(audit)
            const progress = Math.round(auditProgress(audit) * 100)
            const active = selected?.id === audit.id
            return (
              <button
                key={audit.id}
                type="button"
                onClick={() => setSelectedId(audit.id)}
                className={`surface-card w-full rounded-2xl border p-4 text-left transition ${
                  active ? 'border-brand-500 shadow-theme-sm' : 'border-themed hover:border-brand-300'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-brand-500">{audit.code}</span>
                  <AuditStatePill state={state} />
                </div>
                <p className="mt-2 line-clamp-2 text-sm font-medium text-heading">{audit.scope}</p>
                <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                  <span className="inline-flex items-center gap-1">
                    <IconBase name="book" size={12} />
                    {audit.standard}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <IconBase name="calendar" size={12} />
                    {formatDate(audit.doneAt ?? audit.plannedFor, i18n.language)}
                  </span>
                </p>

                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                  <span
                    className={`block h-full rounded-full ${audit.doneAt ? 'bg-success-500' : 'bg-brand-500'}`}
                    style={{ width: progress + '%' }}
                  />
                </div>
                <p className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
                  <span>{t('audits.progress', { done: audit.items.length - tally.pendente, total: audit.items.length })}</span>
                  {tally.naoConforme > 0 && (
                    <span className="font-medium text-error-500">
                      {t('audits.ncCount', { count: tally.naoConforme })}
                    </span>
                  )}
                </p>
              </button>
            )
          })}
        </section>

        <section className="min-w-0 xl:col-span-2">
          {!selected ? (
            <div className="surface-card rounded-2xl border">
              <EmptyState icon="clipboard-check" title={t('audits.emptyTitle')} description={t('audits.emptyDesc')} />
            </div>
          ) : (
            <div className="surface-card rounded-2xl border">
              <header className="border-b border-themed p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-semibold text-heading">{selected.code}</h2>
                      <AuditStatePill state={auditState(selected, now)} />
                    </div>
                    <p className="mt-1.5 text-sm text-muted">{selected.scope}</p>
                  </div>

                  {selected.doneAt === null ? (
                    <button
                      type="button"
                      onClick={() => {
                        const result = completeAudit(selected.id)
                        if (result.ok) notifySuccess(t('audits.completed', { code: selected.code }))
                        else if (result.reason === 'pendingItems')
                          notifyError(t('audits.blockedPending', { count: result.pending }))
                      }}
                      disabled={!auditComplete(selected)}
                      title={auditComplete(selected) ? undefined : t('audits.blockedHint')}
                      className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg bg-success-500 px-4 text-sm font-medium text-white transition hover:bg-success-600 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <IconBase name="check" size={16} />
                      {t('audits.complete')}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        reopenAudit(selected.id)
                        notifyWarning(t('audits.reopened'))
                      }}
                      className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:text-heading"
                    >
                      <IconBase name="refresh-cw" size={16} />
                      {t('audits.reopen')}
                    </button>
                  )}
                </div>

                <dl className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-xl border border-themed px-3 py-2">
                    <dt className="text-xs text-muted">{t('audits.standard')}</dt>
                    <dd className="mt-0.5 text-sm font-medium text-heading">{selected.standard}</dd>
                  </div>
                  <div className="rounded-xl border border-themed px-3 py-2">
                    <dt className="text-xs text-muted">{t('audits.auditor')}</dt>
                    <dd className="mt-0.5 inline-flex items-center gap-2 text-sm font-medium text-heading">
                      <Avatar
                        src={personById(people, selected.auditorId)?.avatar}
                        name={personById(people, selected.auditorId)?.name}
                        size="xs"
                      />
                      <span className="truncate">{personById(people, selected.auditorId)?.name ?? '—'}</span>
                    </dd>
                  </div>
                  <div className="rounded-xl border border-themed px-3 py-2">
                    <dt className="text-xs text-muted">{selected.doneAt ? t('audits.doneAt') : t('audits.plannedFor')}</dt>
                    <dd className="mt-0.5 text-sm font-medium text-heading">
                      {formatDate(selected.doneAt ?? selected.plannedFor, i18n.language)}
                    </dd>
                    {selected.doneAt === null && (
                      <dd className="mt-0.5 text-xs text-muted">
                        {daysUntil(selected.plannedFor, now) < 0
                          ? t('audits.lateBy', { count: -daysUntil(selected.plannedFor, now) })
                          : t('audits.inDays', { count: daysUntil(selected.plannedFor, now) })}
                      </dd>
                    )}
                  </div>
                  <div className="rounded-xl border border-themed px-3 py-2">
                    <dt className="text-xs text-muted">{t('audits.processes')}</dt>
                    <dd className="mt-0.5 flex flex-wrap gap-1">
                      {selected.processIds.map((pid) => (
                        <span key={pid} className="text-sm font-medium text-heading">
                          {processById(processes, pid)?.name ?? '—'}
                        </span>
                      ))}
                    </dd>
                  </div>
                </dl>

                {/* A regra que faz a auditoria valer: item não conforme vira NC. */}
                <p className="mt-4 flex items-start gap-2 rounded-xl border border-dashed border-themed p-3 text-xs text-muted">
                  <IconBase name="info" size={14} className="mt-0.5 shrink-0 text-brand-500" />
                  {t('audits.ncRule')}
                </p>
              </header>

              <div className="p-5">
                <div className="mb-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
                  {(() => {
                    const tally = auditTally(selected)
                    return (
                      <>
                        <span className="text-success-600">{t('audits.tallyConforme', { count: tally.conforme })}</span>
                        <span className="text-error-500">{t('audits.tallyNao', { count: tally.naoConforme })}</span>
                        <span className="text-warning-600">{t('audits.tallyObs', { count: tally.observacao })}</span>
                        <span className="text-muted">{t('audits.tallyNa', { count: tally.na })}</span>
                        <span className="text-muted">{t('audits.tallyPendente', { count: tally.pendente })}</span>
                      </>
                    )
                  })()}
                </div>

                <AuditChecklist
                  audit={selected}
                  ncs={ncs}
                  readOnly={selected.doneAt !== null}
                  onSetResult={(itemId, result, note) => {
                    const change = setAuditItemResult(selected.id, itemId, result, note)
                    if (change.createdNcId !== null) {
                      const created = useQmsStore.getState().ncs.find((n) => n.id === change.createdNcId)
                      notifyWarning(t('audits.ncCreated', { code: created?.code ?? '' }))
                    }
                    if (change.removedNcId !== null) notifySuccess(t('audits.ncRemoved'))
                    if (change.keptNcId !== null) notifyWarning(t('audits.ncKept'))
                  }}
                />

                {ncsOfAudit(ncs, selected.id).length > 0 && (
                  <p className="mt-5 text-xs text-muted">
                    {t('audits.linkedNcs', { count: ncsOfAudit(ncs, selected.id).length })}
                  </p>
                )}
              </div>
            </div>
          )}
        </section>
      </div>
    </>
  )
}
