import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { ApexOptions } from 'apexcharts'
import PageHeader from '@/components/app/PageHeader'
import ApexChart from '@/components/ui/ApexChart'
import IconBase from '@/components/ui/IconBase'
import Avatar from '@/components/ui/Avatar'
import EmptyState from '@/components/ui/EmptyState'
import KpiCard from '@/components/qu/KpiCard'
import { NcStatusPill, ReviewStatePill, SeverityPill } from '@/components/qu/StatusPill'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useQmsStore } from '@/stores/qms'
import {
  NC_FLOW,
  auditsInMonth,
  auditsPlannedAhead,
  countByStatus,
  docReviewDays,
  docReviewState,
  docsToReview,
  lateActionCount,
  ncsByProcess,
  onTargetCount,
  openNcs,
  pendingActions,
  personById,
  processById,
} from '@/data/query'
import { formatDate } from '@/lib/format'

const STATUS_COLOR: Record<string, string> = {
  aberta: '#f04438',
  'em-analise': '#f79009',
  'em-acao': '#465fff',
  'aguardando-eficacia': '#98a2b3',
  encerrada: '#12b76a',
}

export default function DashboardPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('dashboard.title'))

  const ncs = useQmsStore((s) => s.ncs)
  const audits = useQmsStore((s) => s.audits)
  const docs = useQmsStore((s) => s.docs)
  const indicators = useQmsStore((s) => s.indicators)
  const processes = useQmsStore((s) => s.processes)
  const people = useQmsStore((s) => s.people)

  // Uma única âncora de "agora" para todos os cálculos desta tela.
  const now = useMemo(() => new Date(), [])

  const open = openNcs(ncs)
  const late = lateActionCount(ncs, now)
  const monthAudits = auditsInMonth(audits, now)
  const onTarget = onTargetCount(indicators)
  const targetPct = indicators.length === 0 ? 0 : Math.round((onTarget / indicators.length) * 100)

  const byProcess = useMemo(() => ncsByProcess(ncs, processes), [ncs, processes])
  const byStatus = useMemo(() => countByStatus(ncs), [ncs])
  const upcoming = useMemo(() => pendingActions(ncs, now).slice(0, 6), [ncs, now])
  const review = useMemo(() => docsToReview(docs, now).slice(0, 5), [docs, now])
  const nextAudits = useMemo(() => auditsPlannedAhead(audits, now).slice(0, 3), [audits, now])

  const processOptions = useMemo<ApexOptions>(
    () => ({
      chart: { type: 'bar', stacked: true },
      plotOptions: { bar: { horizontal: true, borderRadius: 4, barHeight: '60%' } },
      colors: ['#f04438', '#12b76a'],
      xaxis: { categories: byProcess.map((r) => processById(processes, r.processId)?.name ?? '—') },
      legend: { show: true, position: 'top', horizontalAlign: 'left' },
    }),
    [byProcess, processes]
  )

  const statusOptions = useMemo<ApexOptions>(
    () => ({
      chart: { type: 'donut' },
      labels: NC_FLOW.map((s) => t('ncStatuses.' + s)),
      colors: NC_FLOW.map((s) => STATUS_COLOR[s]),
      legend: { show: true, position: 'bottom' },
      plotOptions: { pie: { donut: { size: '68%' } } },
    }),
    [t]
  )

  return (
    <>
      <PageHeader
        title={t('dashboard.title')}
        subtitle={t('dashboard.subtitle')}
        crumbs={[{ label: t('brand'), href: '/app', icon: 'shield-check' }, { label: t('dashboard.title') }]}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title={t('dashboard.openNcs')}
          value={open.length}
          icon="alert-triangle"
          accent="error"
          hint={t('dashboard.openNcsHint', { count: ncs.length })}
        />
        <KpiCard
          title={t('dashboard.lateActions')}
          value={late}
          icon="clock"
          accent={late > 0 ? 'warning' : 'success'}
          hint={t('dashboard.lateActionsHint')}
        />
        <KpiCard
          title={t('dashboard.monthAudits')}
          value={monthAudits.length}
          icon="clipboard-check"
          accent="brand"
          hint={t('dashboard.monthAuditsHint', { count: audits.filter((a) => a.doneAt === null).length })}
        />
        <KpiCard
          title={t('dashboard.onTarget')}
          value={targetPct + '%'}
          icon="target"
          accent={targetPct >= 70 ? 'success' : 'warning'}
          hint={t('dashboard.onTargetHint', { hit: onTarget, total: indicators.length })}
        />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <section className="surface-card min-w-0 rounded-2xl border p-5 xl:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-heading">{t('dashboard.byProcess')}</h2>
              <p className="mt-0.5 text-xs text-muted">{t('dashboard.byProcessHint')}</p>
            </div>
            <Link to="/app/nao-conformidades" className="text-sm font-medium text-brand-500 hover:text-brand-600">
              {t('common.viewAll')}
            </Link>
          </div>
          <div className="-mx-2 mt-4">
            <ApexChart
              type="bar"
              height={340}
              series={[
                { name: t('dashboard.seriesOpen'), data: byProcess.map((r) => r.open) },
                { name: t('dashboard.seriesClosed'), data: byProcess.map((r) => r.total - r.open) },
              ]}
              options={processOptions}
            />
          </div>
        </section>

        <section className="surface-card min-w-0 rounded-2xl border p-5">
          <h2 className="text-base font-semibold text-heading">{t('dashboard.byStatus')}</h2>
          <p className="mt-0.5 text-xs text-muted">{t('dashboard.byStatusHint')}</p>
          <div className="-mx-2 mt-4">
            <ApexChart
              type="donut"
              height={320}
              series={NC_FLOW.map((s) => byStatus[s])}
              options={statusOptions}
            />
          </div>
        </section>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <section className="surface-card min-w-0 rounded-2xl border">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-themed px-5 py-4">
            <h2 className="text-base font-semibold text-heading">{t('dashboard.upcoming')}</h2>
            <span className="text-xs text-muted">{t('dashboard.upcomingHint')}</span>
          </div>
          {upcoming.length === 0 ? (
            <EmptyState icon="check-circle" title={t('dashboard.noActions')} description={t('dashboard.noActionsDesc')} />
          ) : (
            <ul className="divide-y divide-themed">
              {upcoming.map((row) => {
                const owner = personById(people, row.action.ownerId)
                return (
                  <li key={row.action.id}>
                    <Link
                      to={'/app/nao-conformidades/' + row.nc.id}
                      className="flex items-start gap-3 px-5 py-3.5 transition hover:bg-gray-50 dark:hover:bg-white/5"
                    >
                      <span
                        className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                          row.late
                            ? 'bg-error-50 text-error-500 dark:bg-error-500/15'
                            : 'bg-brand-50 text-brand-500 dark:bg-brand-500/15'
                        }`}
                      >
                        <IconBase name={row.late ? 'alert-triangle' : 'clock'} size={18} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-heading">{row.action.what}</p>
                        <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                          <span className="font-semibold text-brand-500">{row.nc.code}</span>
                          <span className="inline-flex items-center gap-1.5">
                            <Avatar src={owner?.avatar} name={owner?.name} size="xs" />
                            {owner?.name ?? '—'}
                          </span>
                          <span>{formatDate(row.action.dueAt, i18n.language)}</span>
                        </p>
                      </div>
                      <span
                        className={`shrink-0 text-xs font-medium ${row.late ? 'text-error-500' : 'text-muted'}`}
                      >
                        {row.late
                          ? t('actions.lateBy', { count: -row.daysLeft })
                          : row.daysLeft === 0
                            ? t('actions.dueToday')
                            : t('actions.daysLeft', { count: row.daysLeft })}
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        <section className="surface-card min-w-0 rounded-2xl border">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-themed px-5 py-4">
            <h2 className="text-base font-semibold text-heading">{t('dashboard.toReview')}</h2>
            <Link to="/app/documentos" className="text-sm font-medium text-brand-500 hover:text-brand-600">
              {t('common.viewAll')}
            </Link>
          </div>
          {review.length === 0 ? (
            <EmptyState icon="file-check" title={t('dashboard.noReview')} description={t('dashboard.noReviewDesc')} />
          ) : (
            <ul className="divide-y divide-themed">
              {review.map((doc) => {
                const left = docReviewDays(doc, now)
                return (
                  <li key={doc.id} className="flex items-start gap-3 px-5 py-3.5">
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-warning-50 text-warning-600 dark:bg-warning-500/15">
                      <IconBase name="file-text" size={18} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-heading">
                        <span className="text-brand-500">{doc.code}</span> · {doc.title}
                      </p>
                      <p className="mt-0.5 text-xs text-muted">
                        {left < 0 ? t('docs.overdueBy', { count: -left }) : t('docs.dueIn', { count: left })}
                      </p>
                    </div>
                    <ReviewStatePill state={docReviewState(doc, now)} />
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <section className="surface-card min-w-0 rounded-2xl border">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-themed px-5 py-4">
            <h2 className="text-base font-semibold text-heading">{t('dashboard.recentNcs')}</h2>
            <Link to="/app/nao-conformidades" className="text-sm font-medium text-brand-500 hover:text-brand-600">
              {t('common.viewAll')}
            </Link>
          </div>
          <ul className="divide-y divide-themed">
            {[...open]
              .sort((a, b) => (a.openedAt < b.openedAt ? 1 : -1))
              .slice(0, 5)
              .map((nc) => (
                <li key={nc.id}>
                  <Link
                    to={'/app/nao-conformidades/' + nc.id}
                    className="flex flex-wrap items-center gap-3 px-5 py-3.5 transition hover:bg-gray-50 dark:hover:bg-white/5"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-heading">{nc.title}</p>
                      <p className="mt-0.5 text-xs text-muted">
                        <span className="font-semibold text-brand-500">{nc.code}</span> ·{' '}
                        {processById(processes, nc.processId)?.name ?? '—'} ·{' '}
                        {formatDate(nc.openedAt, i18n.language)}
                      </p>
                    </div>
                    <SeverityPill severity={nc.severity} />
                    <NcStatusPill status={nc.status} />
                  </Link>
                </li>
              ))}
          </ul>
        </section>

        <section className="surface-card min-w-0 rounded-2xl border">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-themed px-5 py-4">
            <h2 className="text-base font-semibold text-heading">{t('dashboard.nextAudits')}</h2>
            <Link to="/app/auditorias" className="text-sm font-medium text-brand-500 hover:text-brand-600">
              {t('common.viewAll')}
            </Link>
          </div>
          {nextAudits.length === 0 ? (
            <EmptyState icon="clipboard-check" title={t('dashboard.noAudits')} description={t('dashboard.noAuditsDesc')} />
          ) : (
            <ul className="divide-y divide-themed">
              {nextAudits.map((audit) => (
                <li key={audit.id} className="flex items-start gap-3 px-5 py-3.5">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                    <IconBase name="calendar" size={18} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-heading">
                      <span className="text-brand-500">{audit.code}</span> · {audit.standard}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-muted">{audit.scope}</p>
                  </div>
                  <span className="shrink-0 text-xs text-muted">{formatDate(audit.plannedFor, i18n.language)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  )
}
