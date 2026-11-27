import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import IconBase from '@/components/ui/IconBase'
import { useQmsStore } from '@/stores/qms'
import { quImage } from '@/data/mock'
import {
  auditsInMonth,
  daysUntil,
  docsByStatus,
  onTargetCount,
  openNcs,
} from '@/data/query'
import { formatDate, formatNumber } from '@/lib/format'

const STEPS = [
  { key: 'describe', icon: 'edit' },
  { key: 'analyse', icon: 'fishbone' },
  { key: 'act', icon: 'clipboard-list' },
  { key: 'verify', icon: 'shield-check' },
]

export default function HomePage() {
  const { t, i18n } = useTranslation()
  usePageTitle()

  const organization = useQmsStore((s) => s.organization)
  const certifications = useQmsStore((s) => s.certifications)
  const processes = useQmsStore((s) => s.processes)
  const ncs = useQmsStore((s) => s.ncs)
  const audits = useQmsStore((s) => s.audits)
  const docs = useQmsStore((s) => s.docs)
  const indicators = useQmsStore((s) => s.indicators)

  // Uma âncora de "agora" para a página inteira: dois `new Date()` no mesmo
  // render fariam os números divergirem na virada do dia.
  const now = useMemo(() => new Date(), [])

  const numbers = useMemo(
    () => [
      { value: formatNumber(processes.length, i18n.language), label: t('home.numbers.processes') },
      { value: formatNumber(docsByStatus(docs, 'vigente').length, i18n.language), label: t('home.numbers.docs') },
      {
        value: formatNumber(audits.filter((a) => a.doneAt !== null).length, i18n.language),
        label: t('home.numbers.audits'),
      },
      {
        value: onTargetCount(indicators) + '/' + indicators.length,
        label: t('home.numbers.indicators'),
      },
    ],
    [processes, docs, audits, indicators, i18n.language, t]
  )

  const closed = ncs.filter((n) => n.status === 'encerrada').length
  const open = openNcs(ncs).length
  const monthAudits = auditsInMonth(audits, now).length

  return (
    <>
      {/* Hero — overlay em absolute inset-0, conteúdo em relative. Nunca -z-10. */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-700 via-brand-600 to-brand-800">
        <div className="absolute inset-0" aria-hidden>
          <img
            src={quImage('planta-usinagem-hero', 1400, 800)}
            alt=""
            className="h-full w-full object-cover opacity-25"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-brand-800/85 via-brand-700/80 to-brand-900/90" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 md:py-28 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div className="min-w-0">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white">
                <IconBase name="award" size={14} />
                {t('home.hero.badge', { standard: certifications[0]?.standard ?? 'ISO 9001:2015' })}
              </span>
              <h1 className="mt-5 text-3xl leading-tight font-bold text-white sm:text-title-md lg:text-title-lg">
                {t('home.hero.title')}
              </h1>
              <p className="mt-5 max-w-xl text-base text-white/85 sm:text-lg">{t('home.hero.subtitle')}</p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  to="/certificacoes"
                  className="inline-flex h-12 items-center gap-2 rounded-lg bg-white px-6 text-sm font-semibold text-brand-600 transition hover:bg-brand-50"
                >
                  <IconBase name="award" size={18} />
                  {t('home.hero.certifications')}
                </Link>
                <Link
                  to="/reportar"
                  className="inline-flex h-12 items-center gap-2 rounded-lg border border-white/40 px-6 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  {t('home.hero.report')}
                  <IconBase name="arrow-right" size={18} />
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-white/85">
                <span className="inline-flex items-center gap-2">
                  <IconBase name="check-circle" size={16} />
                  {t('home.hero.point1')}
                </span>
                <span className="inline-flex items-center gap-2">
                  <IconBase name="shield-check" size={16} />
                  {t('home.hero.point2')}
                </span>
              </div>
            </div>

            <div className="relative min-w-0">
              <img
                src={quImage('inspecao-dimensional', 900, 640)}
                alt=""
                className="h-64 w-full rounded-3xl object-cover shadow-theme-xl sm:h-80 lg:h-96"
              />
              <div className="surface-card absolute right-4 -bottom-6 left-4 rounded-2xl border p-4 shadow-theme-lg sm:right-auto sm:left-8 sm:w-72">
                <p className="text-xs text-muted">{t('home.hero.cardLabel')}</p>
                <p className="mt-1 text-title-sm font-bold text-heading">
                  {t('home.hero.cardValue', { closed, total: ncs.length })}
                </p>
                <p className="mt-1 text-xs text-muted">{t('home.hero.cardHint', { count: open })}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Números do sistema */}
      <section className="surface-card border-y border-themed">
        <div className="mx-auto max-w-7xl px-4 py-14 pt-16 sm:px-6 lg:px-8">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {numbers.map((item) => (
              <div key={item.label} className="min-w-0 text-center">
                <p className="text-title-sm font-bold break-words text-brand-500">{item.value}</p>
                <p className="mt-1 text-sm text-muted">{item.label}</p>
              </div>
            ))}
          </div>
          <p className="mt-8 text-center text-xs text-muted">{t('home.numbers.hint', { count: monthAudits })}</p>
        </div>
      </section>

      {/* Política da qualidade */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-wider text-brand-500 uppercase">{t('home.policy.eyebrow')}</p>
            <h2 className="mt-1 text-2xl font-bold text-heading sm:text-title-sm">{t('home.policy.title')}</h2>
            <p className="mt-4 text-sm text-muted">{t('home.policy.body')}</p>
            <div className="mt-5 inline-flex flex-wrap items-center gap-3 rounded-xl border border-themed px-4 py-3 text-sm">
              <span className="inline-flex items-center gap-1.5 font-medium text-heading">
                <IconBase name="file-check" size={16} className="text-brand-500" />
                {t('home.policy.version', { version: organization.policyVersion })}
              </span>
              <span className="text-muted">
                {t('home.policy.approved', { date: formatDate(organization.policyApprovedAt, i18n.language) })}
              </span>
            </div>
            <div className="mt-6">
              <Link
                to="/politica"
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
              >
                {t('home.policy.cta')}
                <IconBase name="arrow-right" size={16} />
              </Link>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {processes.slice(0, 6).map((p) => (
              <div key={p.id} className="surface-card rounded-2xl border p-4 shadow-theme-sm">
                <span
                  className="flex h-10 w-10 items-center justify-center rounded-xl"
                  style={{ backgroundColor: p.color + '1f', color: p.color }}
                >
                  <IconBase name={p.icon} size={18} />
                </span>
                <h3 className="mt-3 text-sm font-semibold text-heading">{p.name}</h3>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Certificações */}
      <section className="surface-card border-y border-themed">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold tracking-wider text-brand-500 uppercase">
              {t('home.certs.eyebrow')}
            </p>
            <h2 className="mt-1 text-2xl font-bold text-heading sm:text-title-sm">{t('home.certs.title')}</h2>
            <p className="mt-3 text-sm text-muted">{t('home.certs.subtitle')}</p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {certifications.map((cert) => {
              const left = daysUntil(cert.validUntil, now)
              return (
                <article key={cert.id} className="rounded-2xl border border-themed p-5">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                      <IconBase name="award" size={20} />
                    </span>
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-semibold text-heading">{cert.standard}</h3>
                      <p className="truncate text-xs text-muted">{cert.title}</p>
                    </div>
                  </div>
                  <p className="mt-4 line-clamp-3 text-sm text-muted">{cert.scope}</p>
                  <dl className="mt-4 space-y-1 text-xs">
                    <div className="flex justify-between gap-2">
                      <dt className="text-muted">{t('certs.body')}</dt>
                      <dd className="text-right font-medium text-body">{cert.body}</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-muted">{t('certs.validUntil')}</dt>
                      <dd className="text-right font-medium text-body">
                        {formatDate(cert.validUntil, i18n.language)}
                      </dd>
                    </div>
                  </dl>
                  <p className="mt-3 text-xs text-muted">{t('certs.daysLeft', { count: Math.max(left, 0) })}</p>
                </article>
              )
            })}
          </div>

          <div className="mt-10 text-center">
            <Link
              to="/certificacoes"
              className="inline-flex h-11 items-center gap-2 rounded-lg border border-themed px-5 text-sm font-medium text-body transition hover:text-heading"
            >
              {t('home.certs.cta')}
              <IconBase name="arrow-right" size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Como reportar */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-wider text-brand-500 uppercase">{t('home.report.eyebrow')}</p>
          <h2 className="mt-1 text-2xl font-bold text-heading sm:text-title-sm">{t('home.report.title')}</h2>
          <p className="mt-3 text-sm text-muted">{t('home.report.subtitle')}</p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, index) => (
            <div key={step.key} className="surface-card rounded-2xl border p-5 shadow-theme-sm">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                  <IconBase name={step.icon} size={20} />
                </span>
                <span className="text-xs font-semibold text-muted">
                  {t('home.report.step', { number: index + 1 })}
                </span>
              </div>
              <h3 className="mt-4 text-sm font-semibold text-heading">{t('home.report.' + step.key + '.title')}</h3>
              <p className="mt-1.5 text-sm text-muted">{t('home.report.' + step.key + '.desc')}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col items-center gap-4 rounded-2xl border border-brand-200 bg-brand-50/60 p-6 text-center dark:border-brand-500/30 dark:bg-brand-500/10">
          <p className="text-sm text-body">{t('home.report.anonymous')}</p>
          <Link
            to="/reportar"
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            <IconBase name="alert-circle" size={16} />
            {t('home.report.cta')}
          </Link>
        </div>
      </section>
    </>
  )
}
