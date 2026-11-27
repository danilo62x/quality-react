import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import PageHeader from '@/components/app/PageHeader'
import Tabs from '@/components/ui/Tabs'
import IconBase from '@/components/ui/IconBase'
import Avatar from '@/components/ui/Avatar'
import EmptyState from '@/components/ui/EmptyState'
import NcTrail from '@/components/qu/NcTrail'
import FiveWhys from '@/components/qu/FiveWhys'
import ActionList from '@/components/qu/ActionList'
import EffectivenessPanel from '@/components/qu/EffectivenessPanel'
import { CompleteActionDialog, NewActionDialog } from '@/components/qu/ActionDialog'
import { CauseBadge, NcStatusPill, OriginBadge, SeverityPill } from '@/components/qu/StatusPill'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useQmsStore } from '@/stores/qms'
import { useUiStore } from '@/stores/ui'
import {
  auditById,
  daysUntil,
  isNcLate,
  ncAgeDays,
  ncAuthor,
  ncByRef,
  processById,
} from '@/data/query'
import { formatDate } from '@/lib/format'
import type { Action } from '@/data/types'

export default function NcDetailPage() {
  const { t, i18n } = useTranslation()
  const { id = '' } = useParams()

  const ncs = useQmsStore((s) => s.ncs)
  const processes = useQmsStore((s) => s.processes)
  const people = useQmsStore((s) => s.people)
  const audits = useQmsStore((s) => s.audits)
  const setWhy = useQmsStore((s) => s.setWhy)
  const setCauseCategory = useQmsStore((s) => s.setCauseCategory)
  const addAction = useQmsStore((s) => s.addAction)
  const completeAction = useQmsStore((s) => s.completeAction)
  const reopenAction = useQmsStore((s) => s.reopenAction)
  const removeAction = useQmsStore((s) => s.removeAction)
  const verifyEffectiveness = useQmsStore((s) => s.verifyEffectiveness)
  const clearEffectiveness = useQmsStore((s) => s.clearEffectiveness)
  const notifySuccess = useUiStore((s) => s.notifySuccess)
  const notifyError = useUiStore((s) => s.notifyError)
  const notifyWarning = useUiStore((s) => s.notifyWarning)

  const nc = useMemo(() => ncByRef(ncs, id), [ncs, id])
  const now = useMemo(() => new Date(), [])

  const [tab, setTab] = useState(0)
  const [newActionOpen, setNewActionOpen] = useState(false)
  const [completing, setCompleting] = useState<Action | null>(null)

  usePageTitle(nc ? nc.code : t('ncs.notFound'))

  if (!nc) {
    return (
      <div className="surface-card rounded-2xl border">
        <EmptyState
          icon="alert-triangle"
          title={t('ncs.notFound')}
          description={t('ncs.notFoundDesc')}
          action={
            <Link
              to="/app/nao-conformidades"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white"
            >
              <IconBase name="arrow-left" size={16} />
              {t('appNav.ncs')}
            </Link>
          }
        />
      </div>
    )
  }

  const process = processById(processes, nc.processId)
  const author = ncAuthor(nc, people)
  const audit = auditById(audits, nc.auditId)
  const late = isNcLate(nc, now)
  const left = daysUntil(nc.dueAt, now)

  const registro = (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="min-w-0 space-y-5 lg:col-span-2">
        <section className="surface-card rounded-2xl border p-5">
          <h3 className="text-sm font-semibold text-heading">{t('detail.what')}</h3>
          <p className="mt-2 text-sm text-body">{nc.description}</p>
        </section>

        <section className="surface-card rounded-2xl border p-5">
          <h3 className="text-sm font-semibold text-heading">{t('detail.evidence')}</h3>
          <p className="mt-2 flex items-start gap-2 rounded-xl border border-dashed border-themed p-3 text-sm text-body">
            <IconBase name="paperclip" size={16} className="mt-0.5 shrink-0 text-brand-500" />
            {nc.evidence || t('detail.noEvidence')}
          </p>
        </section>

        {audit && (
          <section className="surface-card rounded-2xl border border-brand-200 p-5 dark:border-brand-500/30">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-heading">
              <IconBase name="clipboard-check" size={16} className="text-brand-500" />
              {t('detail.fromAudit')}
            </h3>
            <p className="mt-2 text-sm text-muted">{t('detail.fromAuditDesc')}</p>
            <Link
              to="/app/auditorias"
              className="mt-3 inline-flex items-center gap-2 rounded-lg border border-themed px-3 py-2 text-sm font-medium text-body transition hover:text-heading"
            >
              <span className="font-semibold text-brand-500">{audit.code}</span>
              <span className="max-w-xs truncate text-muted">{audit.standard}</span>
              <IconBase name="arrow-right" size={14} />
            </Link>
          </section>
        )}
      </div>

      <aside className="min-w-0 space-y-5">
        <section className="surface-card rounded-2xl border p-5">
          <h3 className="text-sm font-semibold text-heading">{t('detail.record')}</h3>
          <dl className="mt-4 space-y-4 text-sm">
            <div>
              <dt className="text-xs text-muted">{t('detail.where')}</dt>
              <dd className="mt-0.5 text-body">{nc.location || '—'}</dd>
              {process && (
                <dd className="mt-1 inline-flex items-center gap-1.5 text-xs text-muted">
                  <IconBase name={process.icon} size={12} />
                  {process.name}
                </dd>
              )}
            </div>
            <div>
              <dt className="text-xs text-muted">{t('detail.when')}</dt>
              <dd className="mt-0.5 text-body">{formatDate(nc.openedAt, i18n.language)}</dd>
              <dd className="mt-0.5 text-xs text-muted">{t('detail.age', { count: ncAgeDays(nc, now) })}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted">{t('ncs.due')}</dt>
              <dd className={`mt-0.5 ${late ? 'font-medium text-error-500' : 'text-body'}`}>
                {formatDate(nc.dueAt, i18n.language)}
              </dd>
              <dd className="mt-0.5 text-xs text-muted">
                {nc.status === 'encerrada'
                  ? t('ncs.closed')
                  : left < 0
                    ? t('ncs.overdueBy', { count: -left })
                    : t('ncs.dueIn', { count: left })}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted">{t('ncs.openedBy')}</dt>
              <dd className="mt-1">
                {nc.anonymous ? (
                  <span className="inline-flex items-center gap-2 rounded-lg border border-dashed border-themed px-3 py-2 text-sm text-muted">
                    <IconBase name="eye-off" size={15} />
                    {t('detail.anonymousAuthor')}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-2 text-sm text-body">
                    <Avatar src={author?.avatar} name={author?.name} size="sm" />
                    {author?.name ?? '—'}
                  </span>
                )}
              </dd>
            </div>
          </dl>
        </section>

        <section className="surface-card rounded-2xl border p-5">
          <h3 className="text-sm font-semibold text-heading">{t('detail.classification')}</h3>
          <div className="mt-3 flex flex-wrap gap-2">
            <OriginBadge origin={nc.origin} />
            <SeverityPill severity={nc.severity} />
            {nc.causeCategory && <CauseBadge category={nc.causeCategory} />}
          </div>
        </section>
      </aside>
    </div>
  )

  return (
    <>
      <PageHeader
        title={nc.title}
        subtitle={t('detail.subtitle', { code: nc.code })}
        crumbs={[
          { label: t('brand'), href: '/app', icon: 'shield-check' },
          { label: t('ncs.pageTitle'), href: '/app/nao-conformidades' },
          { label: nc.code },
        ]}
        action={
          <Link
            to="/app/nao-conformidades"
            className="inline-flex h-11 items-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:text-heading"
          >
            <IconBase name="arrow-left" size={16} />
            {t('common.back')}
          </Link>
        }
      />

      <div className="mb-6 flex flex-wrap items-center gap-2">
        <NcStatusPill status={nc.status} />
        <SeverityPill severity={nc.severity} />
        <OriginBadge origin={nc.origin} />
      </div>

      <div className="mb-6">
        <NcTrail nc={nc} />
      </div>

      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { label: t('detail.tabs.record'), icon: 'file-text', content: registro },
          {
            label: t('detail.tabs.cause'),
            icon: 'fishbone',
            content: (
              <FiveWhys
                nc={nc}
                onSetWhy={(index, text) => setWhy(nc.id, index, text)}
                onSetCause={(category) => setCauseCategory(nc.id, category)}
              />
            ),
          },
          {
            label: t('detail.tabs.actions'),
            icon: 'clipboard-list',
            content: (
              <ActionList
                nc={nc}
                people={people}
                now={now}
                onAdd={() => setNewActionOpen(true)}
                onComplete={(action) => setCompleting(action)}
                onReopen={(action) => {
                  reopenAction(nc.id, action.id)
                  notifyWarning(t('actions.reopened'))
                }}
                onRemove={(action) => {
                  removeAction(nc.id, action.id)
                  notifyWarning(t('actions.removed'))
                }}
              />
            ),
          },
          {
            label: t('detail.tabs.effectiveness'),
            icon: 'shield-check',
            content: (
              <EffectivenessPanel
                nc={nc}
                now={now}
                onGoToActions={() => setTab(2)}
                onClear={() => {
                  clearEffectiveness(nc.id)
                  notifyWarning(t('effectiveness.cleared'))
                }}
                onVerify={(ok, note) => {
                  const result = verifyEffectiveness(nc.id, ok, note)
                  if (result.ok) {
                    if (ok) notifySuccess(t('effectiveness.closed', { code: nc.code }))
                    else notifyWarning(t('effectiveness.reopened'))
                    return
                  }
                  notifyError(
                    result.reason === 'openActions'
                      ? t('effectiveness.blockedOpen', { count: result.pending })
                      : t('effectiveness.blockedNoActions')
                  )
                }}
              />
            ),
          },
        ]}
      />

      <NewActionDialog
        open={newActionOpen}
        onClose={() => setNewActionOpen(false)}
        people={people}
        onSubmit={(data) => {
          addAction(nc.id, data)
          notifySuccess(t('actions.added'))
        }}
      />

      <CompleteActionDialog
        action={completing}
        onClose={() => setCompleting(null)}
        onSubmit={(evidence) => {
          if (!completing) return
          completeAction(nc.id, completing.id, evidence)
          notifySuccess(t('actions.completed'))
        }}
      />
    </>
  )
}
