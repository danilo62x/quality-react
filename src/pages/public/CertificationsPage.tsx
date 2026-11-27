import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import IconBase from '@/components/ui/IconBase'
import Badge from '@/components/ui/Badge'
import { useQmsStore } from '@/stores/qms'
import { quImage } from '@/data/mock'
import { daysUntil } from '@/data/query'
import { formatDate } from '@/lib/format'

export default function CertificationsPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('certs.pageTitle'))

  const certifications = useQmsStore((s) => s.certifications)
  const organization = useQmsStore((s) => s.organization)
  const now = useMemo(() => new Date(), [])

  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-700 to-brand-900">
        <div className="absolute inset-0" aria-hidden>
          <img src={quImage('certificacao-auditoria', 1400, 600)} alt="" className="h-full w-full object-cover opacity-20" />
          <div className="absolute inset-0 bg-gradient-to-br from-brand-800/85 to-brand-900/90" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-white sm:text-title-md">{t('certs.pageTitle')}</h1>
          <p className="mt-4 max-w-2xl text-base text-white/85">{t('certs.pageSubtitle')}</p>
          <p className="mt-6 max-w-3xl rounded-xl bg-white/10 p-4 text-sm text-white/90">
            <span className="font-semibold">{t('certs.scopeLabel')}: </span>
            {organization.scope}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="space-y-8">
          {certifications.map((cert) => {
            const left = daysUntil(cert.validUntil, now)
            const expiring = left <= 180
            return (
              <article key={cert.id} className="surface-card overflow-hidden rounded-2xl border shadow-theme-sm">
                <div className="flex flex-col gap-6 p-6 lg:flex-row">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                        <IconBase name="award" size={22} />
                      </span>
                      <div className="min-w-0">
                        <h2 className="text-lg font-semibold text-heading">{cert.standard}</h2>
                        <p className="text-sm text-muted">{cert.title}</p>
                      </div>
                      {expiring ? (
                        <Badge color="warning" icon="clock">
                          {t('certs.renewSoon')}
                        </Badge>
                      ) : (
                        <Badge color="success" icon="check-circle">
                          {t('certs.valid')}
                        </Badge>
                      )}
                    </div>

                    <p className="mt-4 text-sm text-body">{cert.scope}</p>

                    <dl className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                      <div className="rounded-xl border border-themed px-3 py-2.5">
                        <dt className="text-xs text-muted">{t('certs.body')}</dt>
                        <dd className="mt-0.5 text-sm font-medium text-heading">{cert.body}</dd>
                      </div>
                      <div className="rounded-xl border border-themed px-3 py-2.5">
                        <dt className="text-xs text-muted">{t('certs.number')}</dt>
                        <dd className="mt-0.5 text-sm font-medium text-heading">{cert.certificate}</dd>
                      </div>
                      <div className="rounded-xl border border-themed px-3 py-2.5">
                        <dt className="text-xs text-muted">{t('certs.issuedAt')}</dt>
                        <dd className="mt-0.5 text-sm font-medium text-heading">
                          {formatDate(cert.issuedAt, i18n.language)}
                        </dd>
                      </div>
                      <div className="rounded-xl border border-themed px-3 py-2.5">
                        <dt className="text-xs text-muted">{t('certs.validUntil')}</dt>
                        <dd className="mt-0.5 text-sm font-medium text-heading">
                          {formatDate(cert.validUntil, i18n.language)}
                        </dd>
                        <dd className="mt-0.5 text-xs text-muted">
                          {left < 0 ? t('certs.expired') : t('certs.daysLeft', { count: left })}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>

                <div className="border-t border-themed bg-gray-50/60 px-6 py-5 dark:bg-white/[0.02]">
                  <h3 className="text-sm font-semibold text-heading">{t('certs.history')}</h3>
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full min-w-[520px] text-left text-sm">
                      <thead>
                        <tr className="border-b border-themed text-xs text-muted uppercase">
                          <th className="py-2 pr-4 font-medium">{t('certs.date')}</th>
                          <th className="py-2 pr-4 font-medium">{t('certs.kind')}</th>
                          <th className="py-2 pr-4 font-medium">{t('certs.findings')}</th>
                          <th className="py-2 font-medium">{t('certs.result')}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[...cert.history]
                          .sort((a, b) => (a.at < b.at ? 1 : -1))
                          .map((entry) => (
                            <tr key={entry.at} className="border-b border-themed last:border-0">
                              <td className="py-2.5 pr-4 text-body">{formatDate(entry.at, i18n.language)}</td>
                              <td className="py-2.5 pr-4">
                                <Badge color="gray">{t('certKinds.' + entry.kind)}</Badge>
                              </td>
                              <td className="py-2.5 pr-4 text-body">
                                {t('certs.findingCount', { count: entry.findings })}
                              </td>
                              <td className="py-2.5">
                                <Badge color={entry.result === 'recomendado' ? 'success' : 'warning'} dot>
                                  {t('certResults.' + entry.result)}
                                </Badge>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </section>
    </>
  )
}
