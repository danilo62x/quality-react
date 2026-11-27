import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import IconBase from '@/components/ui/IconBase'
import Badge from '@/components/ui/Badge'
import { useQmsStore } from '@/stores/qms'
import { POLICY_GUIDELINES } from '@/data/mock'
import { indicatorState, lastValue, formatIndicatorValue, personById } from '@/data/query'
import { formatDate } from '@/lib/format'

export default function PolicyPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('policy.pageTitle'))

  const organization = useQmsStore((s) => s.organization)
  const people = useQmsStore((s) => s.people)
  const docs = useQmsStore((s) => s.docs)
  const indicators = useQmsStore((s) => s.indicators)
  const processes = useQmsStore((s) => s.processes)

  const lead = personById(people, organization.qualityLeadId)
  const policyDoc = docs.find((d) => d.code === 'POL-01')

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <header>
        <p className="text-xs font-semibold tracking-wider text-brand-500 uppercase">{t('policy.eyebrow')}</p>
        <h1 className="mt-1 text-3xl font-bold text-heading sm:text-title-md">{t('policy.pageTitle')}</h1>
        <p className="mt-4 text-base text-muted">{t('policy.intro')}</p>
      </header>

      {/* Cabeçalho de documento controlado: versão, aprovação e revisão. */}
      <section className="surface-card mt-8 rounded-2xl border p-5">
        <div className="flex flex-wrap items-center gap-3">
          <Badge color="brand" icon="file-check">
            {policyDoc?.code ?? 'POL-01'}
          </Badge>
          <Badge color="gray" icon="tag">
            {t('docs.version', { version: organization.policyVersion })}
          </Badge>
          <Badge color="success" dot>
            {t('docStatuses.vigente')}
          </Badge>
        </div>
        <dl className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <dt className="text-xs text-muted">{t('policy.approvedAt')}</dt>
            <dd className="mt-0.5 text-sm font-medium text-heading">
              {formatDate(organization.policyApprovedAt, i18n.language)}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted">{t('policy.approvedBy')}</dt>
            <dd className="mt-0.5 text-sm font-medium text-heading">{lead?.name ?? '—'}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">{t('policy.unit')}</dt>
            <dd className="mt-0.5 text-sm font-medium text-heading">{organization.unit}</dd>
          </div>
        </dl>
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-semibold text-heading">{t('policy.statementTitle')}</h2>
        <blockquote className="mt-4 rounded-2xl border-l-4 border-brand-500 bg-brand-50/60 p-5 text-base leading-relaxed text-body dark:bg-brand-500/10">
          {t('policy.statement', { organization: organization.name })}
        </blockquote>
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-semibold text-heading">{t('policy.guidelinesTitle')}</h2>
        <p className="mt-2 text-sm text-muted">{t('policy.guidelinesIntro')}</p>
        <ol className="mt-5 space-y-4">
          {POLICY_GUIDELINES.map((g, index) => (
            <li key={g.title} className="surface-card flex gap-4 rounded-2xl border p-5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-500 text-sm font-bold text-white">
                {index + 1}
              </span>
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-heading">{g.title}</h3>
                <p className="mt-1 text-sm text-muted">{g.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-semibold text-heading">{t('policy.objectivesTitle')}</h2>
        <p className="mt-2 text-sm text-muted">{t('policy.objectivesIntro')}</p>
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead>
              <tr className="border-b border-themed text-xs text-muted uppercase">
                <th className="py-2 pr-4 font-medium">{t('policy.objective')}</th>
                <th className="py-2 pr-4 font-medium">{t('policy.process')}</th>
                <th className="py-2 pr-4 font-medium">{t('indicators.goal')}</th>
                <th className="py-2 font-medium">{t('common.status')}</th>
              </tr>
            </thead>
            <tbody>
              {indicators.slice(0, 8).map((indicator) => {
                const state = indicatorState(indicator)
                const value = lastValue(indicator)
                const process = processes.find((p) => p.id === indicator.processId)
                return (
                  <tr key={indicator.id} className="border-b border-themed last:border-0">
                    <td className="py-2.5 pr-4 text-body">{indicator.name}</td>
                    <td className="py-2.5 pr-4 text-muted">{process?.name ?? '—'}</td>
                    <td className="py-2.5 pr-4 text-body">
                      {formatIndicatorValue(indicator.goal, indicator.unit, i18n.language)}
                      <span className="ml-1 text-xs text-muted">({t('directions.' + indicator.direction)})</span>
                    </td>
                    <td className="py-2.5">
                      {state && value !== null && (
                        <Badge color={state === 'na-meta' ? 'success' : state === 'atencao' ? 'warning' : 'error'} dot>
                          {formatIndicatorValue(value, indicator.unit, i18n.language)}
                        </Badge>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="surface-card mt-10 flex flex-col items-start gap-4 rounded-2xl border p-6 sm:flex-row sm:items-center">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
          <IconBase name="alert-circle" size={22} />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-semibold text-heading">{t('policy.reportTitle')}</h2>
          <p className="mt-1 text-sm text-muted">{t('policy.reportDesc')}</p>
        </div>
        <Link
          to="/reportar"
          className="inline-flex h-11 shrink-0 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          {t('nav.report')}
          <IconBase name="arrow-right" size={16} />
        </Link>
      </section>
    </div>
  )
}
