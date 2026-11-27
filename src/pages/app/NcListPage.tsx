import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import PageHeader from '@/components/app/PageHeader'
import FilterBar, { FilterSelect } from '@/components/ui/FilterBar'
import EmptyState from '@/components/ui/EmptyState'
import IconBase from '@/components/ui/IconBase'
import Avatar from '@/components/ui/Avatar'
import Pagination from '@/components/ui/Pagination'
import NcDialog from '@/components/qu/NcDialog'
import { LateBadge, NcStatusPill, OriginBadge, SeverityPill } from '@/components/qu/StatusPill'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useQmsStore } from '@/stores/qms'
import { useUiStore } from '@/stores/ui'
import { useFiltersStore } from '@/stores/filters'
import {
  NC_FLOW,
  SEVERITY_ORDER,
  daysUntil,
  isNcLate,
  lateActions,
  ncAuthor,
  processById,
  severityRank,
} from '@/data/query'
import { formatDate } from '@/lib/format'
import type { NcOrigin, NcSeverity, NcStatus } from '@/data/types'

const ORIGINS: NcOrigin[] = ['auditoria', 'cliente', 'processo', 'fornecedor', 'publico']
const PAGE_SIZE = 10

export default function NcListPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('ncs.pageTitle'))

  const ncs = useQmsStore((s) => s.ncs)
  const processes = useQmsStore((s) => s.processes)
  const people = useQmsStore((s) => s.people)
  const openNc = useQmsStore((s) => s.openNc)
  const notifySuccess = useUiStore((s) => s.notifySuccess)

  const filters = useFiltersStore()
  const [page, setPage] = useState(1)
  const [dialogOpen, setDialogOpen] = useState(false)

  const now = useMemo(() => new Date(), [])

  const rows = useMemo(() => {
    const term = filters.search.trim().toLowerCase()
    return ncs
      .filter((nc) => {
        if (filters.processId !== 'todos' && nc.processId !== filters.processId) return false
        if (filters.origin !== 'todos' && nc.origin !== filters.origin) return false
        if (filters.severity !== 'todos' && nc.severity !== filters.severity) return false
        if (filters.status !== 'todos' && nc.status !== filters.status) return false
        if (!term) return true
        return (
          nc.code.toLowerCase().includes(term) ||
          nc.title.toLowerCase().includes(term) ||
          nc.location.toLowerCase().includes(term)
        )
      })
      .sort((a, b) => {
        const late = Number(isNcLate(b, now)) - Number(isNcLate(a, now))
        if (late !== 0) return late
        const sev = severityRank(a.severity) - severityRank(b.severity)
        if (sev !== 0) return sev
        return a.openedAt < b.openedAt ? 1 : -1
      })
  }, [ncs, filters.search, filters.processId, filters.origin, filters.severity, filters.status, now])

  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const paged = rows.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  function resetPage<T>(fn: (value: T) => void) {
    return (value: T) => {
      fn(value)
      setPage(1)
    }
  }

  return (
    <>
      <PageHeader
        title={t('ncs.pageTitle')}
        subtitle={t('ncs.pageSubtitle')}
        crumbs={[{ label: t('brand'), href: '/app', icon: 'shield-check' }, { label: t('ncs.pageTitle') }]}
        action={
          <button
            type="button"
            onClick={() => setDialogOpen(true)}
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            <IconBase name="plus" size={16} />
            {t('ncs.open')}
          </button>
        }
      />

      <FilterBar
        search={filters.search}
        onSearch={resetPage(filters.setSearch)}
        searchPlaceholder={t('ncs.searchPlaceholder')}
        action={
          filters.activeCount() > 0 ? (
            <button
              type="button"
              onClick={() => {
                filters.clear()
                setPage(1)
              }}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-themed px-3 text-sm font-medium text-body transition hover:text-heading"
            >
              <IconBase name="x" size={14} />
              {t('common.clearFilters')}
            </button>
          ) : undefined
        }
      >
        <FilterSelect
          label={t('ncs.process')}
          value={String(filters.processId)}
          onChange={resetPage((v: string) => filters.setProcessId(v === 'todos' ? 'todos' : Number(v)))}
        >
          <option value="todos">{t('common.all')}</option>
          {processes.map((p) => (
            <option key={p.id} value={String(p.id)}>
              {p.name}
            </option>
          ))}
        </FilterSelect>

        <FilterSelect
          label={t('ncs.origin')}
          value={filters.origin}
          onChange={resetPage((v: string) => filters.setOrigin(v as NcOrigin | 'todos'))}
        >
          <option value="todos">{t('common.all')}</option>
          {ORIGINS.map((o) => (
            <option key={o} value={o}>
              {t('origins.' + o)}
            </option>
          ))}
        </FilterSelect>

        <FilterSelect
          label={t('ncs.severity')}
          value={filters.severity}
          onChange={resetPage((v: string) => filters.setSeverity(v as NcSeverity | 'todos'))}
        >
          <option value="todos">{t('common.all')}</option>
          {SEVERITY_ORDER.map((s) => (
            <option key={s} value={s}>
              {t('severities.' + s)}
            </option>
          ))}
        </FilterSelect>

        <FilterSelect
          label={t('common.status')}
          value={filters.status}
          onChange={resetPage((v: string) => filters.setStatus(v as NcStatus | 'todos'))}
        >
          <option value="todos">{t('common.all')}</option>
          {NC_FLOW.map((s) => (
            <option key={s} value={s}>
              {t('ncStatuses.' + s)}
            </option>
          ))}
        </FilterSelect>
      </FilterBar>

      {rows.length === 0 ? (
        <div className="surface-card rounded-2xl border">
          <EmptyState
            icon="search"
            title={t('ncs.emptyTitle')}
            description={t('ncs.emptyDesc')}
            action={
              <button
                type="button"
                onClick={() => {
                  filters.clear()
                  setPage(1)
                }}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white"
              >
                {t('common.clearFilters')}
              </button>
            }
          />
        </div>
      ) : (
        <>
          <p className="mb-3 text-sm text-muted">{t('ncs.count', { count: rows.length })}</p>

          <div className="surface-card overflow-hidden rounded-2xl border">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead>
                  <tr className="border-b border-themed text-xs text-muted uppercase">
                    <th className="px-5 py-3 font-medium">{t('ncs.code')}</th>
                    <th className="px-5 py-3 font-medium">{t('ncs.process')}</th>
                    <th className="px-5 py-3 font-medium">{t('ncs.origin')}</th>
                    <th className="px-5 py-3 font-medium">{t('ncs.severity')}</th>
                    <th className="px-5 py-3 font-medium">{t('common.status')}</th>
                    <th className="px-5 py-3 font-medium">{t('ncs.due')}</th>
                    <th className="px-5 py-3 font-medium">{t('ncs.openedBy')}</th>
                  </tr>
                </thead>
                <tbody>
                  {paged.map((nc) => {
                    const author = ncAuthor(nc, people)
                    const late = isNcLate(nc, now)
                    const lateCount = lateActions(nc, now).length
                    const left = daysUntil(nc.dueAt, now)
                    return (
                      <tr
                        key={nc.id}
                        className="border-b border-themed last:border-0 hover:bg-gray-50 dark:hover:bg-white/5"
                      >
                        <td className="px-5 py-3">
                          <Link to={'/app/nao-conformidades/' + nc.id} className="block min-w-0">
                            <span className="text-xs font-semibold text-brand-500">{nc.code}</span>
                            <span className="mt-0.5 block max-w-xs truncate text-sm font-medium text-heading">
                              {nc.title}
                            </span>
                            <span className="mt-0.5 block max-w-xs truncate text-xs text-muted">{nc.location}</span>
                          </Link>
                        </td>
                        <td className="px-5 py-3 text-muted">{processById(processes, nc.processId)?.name ?? '—'}</td>
                        <td className="px-5 py-3">
                          <OriginBadge origin={nc.origin} />
                        </td>
                        <td className="px-5 py-3">
                          <SeverityPill severity={nc.severity} />
                        </td>
                        <td className="px-5 py-3">
                          <div className="flex flex-col items-start gap-1.5">
                            <NcStatusPill status={nc.status} />
                            {lateCount > 0 && <LateBadge days={-daysUntil(lateActions(nc, now)[0].dueAt, now)} />}
                          </div>
                        </td>
                        <td className="px-5 py-3">
                          <span className={`text-sm ${late ? 'font-medium text-error-500' : 'text-body'}`}>
                            {formatDate(nc.dueAt, i18n.language)}
                          </span>
                          <span className="mt-0.5 block text-xs text-muted">
                            {nc.status === 'encerrada'
                              ? t('ncs.closed')
                              : left < 0
                                ? t('ncs.overdueBy', { count: -left })
                                : t('ncs.dueIn', { count: left })}
                          </span>
                        </td>
                        <td className="px-5 py-3">
                          {nc.anonymous ? (
                            <span className="inline-flex items-center gap-1.5 text-sm text-muted">
                              <IconBase name="eye-off" size={14} />
                              {t('ncs.anonymous')}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-2 text-sm text-body">
                              <Avatar src={author?.avatar} name={author?.name} size="xs" />
                              <span className="max-w-[9rem] truncate">{author?.name ?? '—'}</span>
                            </span>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-6">
            <Pagination page={safePage} totalPages={totalPages} onChange={setPage} />
          </div>
        </>
      )}

      <NcDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        processes={processes}
        people={people}
        onSubmit={(data) => {
          const nc = openNc(data)
          notifySuccess(t('ncs.created', { code: nc.code }))
          setPage(1)
        }}
      />
    </>
  )
}
