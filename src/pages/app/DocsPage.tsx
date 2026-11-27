import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import PageHeader from '@/components/app/PageHeader'
import FilterBar, { FilterSelect } from '@/components/ui/FilterBar'
import Drawer from '@/components/ui/Drawer'
import EmptyState from '@/components/ui/EmptyState'
import IconBase from '@/components/ui/IconBase'
import KpiCard from '@/components/qu/KpiCard'
import DocHistory from '@/components/qu/DocHistory'
import { DocStatusPill, ReviewStatePill } from '@/components/qu/StatusPill'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useQmsStore } from '@/stores/qms'
import { useUiStore } from '@/stores/ui'
import { useFiltersStore } from '@/stores/filters'
import {
  bumpVersion,
  docReviewDays,
  docReviewState,
  docsByStatus,
  docsToReview,
  nextReviewAt,
  processById,
} from '@/data/query'
import { formatDate } from '@/lib/format'
import type { ControlledDoc, DocStatus } from '@/data/types'

const STATUSES: DocStatus[] = ['rascunho', 'em-aprovacao', 'vigente', 'obsoleto']

export default function DocsPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('docs.pageTitle'))

  const docs = useQmsStore((s) => s.docs)
  const processes = useQmsStore((s) => s.processes)
  const people = useQmsStore((s) => s.people)
  const approveDoc = useQmsStore((s) => s.approveDoc)
  const submitDoc = useQmsStore((s) => s.submitDoc)
  const reviewDoc = useQmsStore((s) => s.reviewDoc)
  const obsoleteDoc = useQmsStore((s) => s.obsoleteDoc)
  const notifySuccess = useUiStore((s) => s.notifySuccess)
  const notifyWarning = useUiStore((s) => s.notifyWarning)
  const notifyError = useUiStore((s) => s.notifyError)

  const processId = useFiltersStore((s) => s.processId)
  const setProcessId = useFiltersStore((s) => s.setProcessId)

  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<DocStatus | 'todos'>('todos')
  const [selected, setSelected] = useState<ControlledDoc | null>(null)

  const now = useMemo(() => new Date(), [])

  const rows = useMemo(() => {
    const term = search.trim().toLowerCase()
    return docs
      .filter((d) => {
        if (processId !== 'todos' && d.processId !== processId) return false
        if (status !== 'todos' && d.status !== status) return false
        if (!term) return true
        return d.code.toLowerCase().includes(term) || d.title.toLowerCase().includes(term)
      })
      .sort((a, b) => a.code.localeCompare(b.code))
  }, [docs, search, processId, status])

  const review = docsToReview(docs, now)
  const overdue = review.filter((d) => docReviewState(d, now) === 'vencido').length
  const current = selected ? (docs.find((d) => d.id === selected.id) ?? selected) : null

  return (
    <>
      <PageHeader
        title={t('docs.pageTitle')}
        subtitle={t('docs.pageSubtitle')}
        crumbs={[{ label: t('brand'), href: '/app', icon: 'shield-check' }, { label: t('docs.pageTitle') }]}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard title={t('docs.kpiTotal')} value={docs.length} icon="file-text" accent="brand" />
        <KpiCard title={t('docs.kpiCurrent')} value={docsByStatus(docs, 'vigente').length} icon="file-check" accent="success" />
        <KpiCard
          title={t('docs.kpiPending')}
          value={docsByStatus(docs, 'em-aprovacao').length}
          icon="clock"
          accent="warning"
        />
        <KpiCard
          title={t('docs.kpiReview')}
          value={review.length}
          icon="refresh-cw"
          accent={overdue > 0 ? 'error' : 'warning'}
          hint={t('docs.kpiReviewHint', { count: overdue })}
        />
      </div>

      <div className="mt-6">
        <FilterBar search={search} onSearch={setSearch} searchPlaceholder={t('docs.searchPlaceholder')}>
          <FilterSelect
            label={t('ncs.process')}
            value={String(processId)}
            onChange={(v) => setProcessId(v === 'todos' ? 'todos' : Number(v))}
          >
            <option value="todos">{t('common.all')}</option>
            {processes.map((p) => (
              <option key={p.id} value={String(p.id)}>
                {p.name}
              </option>
            ))}
          </FilterSelect>
          <FilterSelect label={t('common.status')} value={status} onChange={(v) => setStatus(v as DocStatus | 'todos')}>
            <option value="todos">{t('common.all')}</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {t('docStatuses.' + s)}
              </option>
            ))}
          </FilterSelect>
        </FilterBar>
      </div>

      {rows.length === 0 ? (
        <div className="surface-card rounded-2xl border">
          <EmptyState
            icon="file-text"
            title={t('docs.emptyTitle')}
            description={t('docs.emptyDesc')}
            action={
              <button
                type="button"
                onClick={() => {
                  setSearch('')
                  setStatus('todos')
                  setProcessId('todos')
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
            <table className="w-full min-w-[880px] text-left text-sm">
              <thead>
                <tr className="border-b border-themed text-xs text-muted uppercase">
                  <th className="px-5 py-3 font-medium">{t('docs.code')}</th>
                  <th className="px-5 py-3 font-medium">{t('ncs.process')}</th>
                  <th className="px-5 py-3 font-medium">{t('docs.versionShort')}</th>
                  <th className="px-5 py-3 font-medium">{t('common.status')}</th>
                  <th className="px-5 py-3 font-medium">{t('docs.nextReview')}</th>
                  <th className="px-5 py-3 text-right font-medium">{t('common.actions')}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((doc) => {
                  const state = docReviewState(doc, now)
                  const left = docReviewDays(doc, now)
                  return (
                    <tr key={doc.id} className="border-b border-themed last:border-0 hover:bg-gray-50 dark:hover:bg-white/5">
                      <td className="px-5 py-3">
                        <button type="button" onClick={() => setSelected(doc)} className="block max-w-xs text-left">
                          <span className="text-xs font-semibold text-brand-500">{doc.code}</span>
                          <span className="mt-0.5 block truncate text-sm font-medium text-heading">{doc.title}</span>
                        </button>
                      </td>
                      <td className="px-5 py-3 text-muted">{processById(processes, doc.processId)?.name ?? '—'}</td>
                      <td className="px-5 py-3 text-body">{doc.version}</td>
                      <td className="px-5 py-3">
                        <DocStatusPill status={doc.status} />
                      </td>
                      <td className="px-5 py-3">
                        {doc.status === 'vigente' ? (
                          <>
                            <span className={`text-sm ${state === 'vencido' ? 'font-medium text-error-500' : 'text-body'}`}>
                              {formatDate(nextReviewAt(doc), i18n.language)}
                            </span>
                            <span className="mt-0.5 block text-xs text-muted">
                              {left < 0 ? t('docs.overdueBy', { count: -left }) : t('docs.dueIn', { count: left })}
                            </span>
                          </>
                        ) : (
                          <ReviewStatePill state={state} />
                        )}
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex flex-wrap items-center justify-end gap-2">
                          {doc.status === 'rascunho' && (
                            <button
                              type="button"
                              onClick={() => {
                                submitDoc(doc.id)
                                notifySuccess(t('docs.submitted', { code: doc.code }))
                              }}
                              className="focus-ring inline-flex h-9 items-center gap-1.5 rounded-lg border border-themed px-3 text-xs font-medium text-body transition hover:text-heading"
                            >
                              <IconBase name="send" size={13} />
                              {t('docs.submit')}
                            </button>
                          )}
                          {doc.status !== 'obsoleto' && (
                            <button
                              type="button"
                              onClick={() => {
                                const result = approveDoc(doc.id, people[0]?.id ?? 1)
                                if (result.ok)
                                  notifySuccess(
                                    t('docs.approved', { code: doc.code, version: bumpVersion(doc.version) })
                                  )
                                else notifyError(t('docs.approveError'))
                              }}
                              title={t('docs.approveHint', { version: bumpVersion(doc.version) })}
                              className="focus-ring inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand-500 px-3 text-xs font-medium text-white transition hover:bg-brand-600"
                            >
                              <IconBase name="check" size={13} />
                              {t('docs.approve')}
                            </button>
                          )}
                          {doc.status === 'vigente' && (
                            <button
                              type="button"
                              onClick={() => {
                                reviewDoc(doc.id)
                                notifySuccess(t('docs.reviewed', { code: doc.code }))
                              }}
                              title={t('docs.reviewHint')}
                              className="focus-ring inline-flex h-9 items-center gap-1.5 rounded-lg border border-themed px-3 text-xs font-medium text-body transition hover:text-heading"
                            >
                              <IconBase name="refresh-cw" size={13} />
                              {t('docs.review')}
                            </button>
                          )}
                          {doc.status === 'vigente' && (
                            <button
                              type="button"
                              onClick={() => {
                                obsoleteDoc(doc.id)
                                notifyWarning(t('docs.obsoleted', { code: doc.code }))
                              }}
                              aria-label={t('docs.obsolete')}
                              title={t('docs.obsolete')}
                              className="focus-ring flex h-9 w-9 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-error-500"
                            >
                              <IconBase name="archive" size={13} />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setSelected(doc)}
                            aria-label={t('docs.history')}
                            title={t('docs.history')}
                            className="focus-ring flex h-9 w-9 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-brand-500"
                          >
                            <IconBase name="history" size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Drawer
        open={current !== null}
        onClose={() => setSelected(null)}
        title={current?.code}
        subtitle={current?.title}
        width="max-w-lg"
      >
        {current && (
          <DocHistory
            doc={current}
            people={people}
            process={processById(processes, current.processId)}
            now={now}
          />
        )}
      </Drawer>
    </>
  )
}
