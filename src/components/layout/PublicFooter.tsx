import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import IconBase from '@/components/ui/IconBase'
import { useQmsStore } from '@/stores/qms'

export default function PublicFooter() {
  const { t } = useTranslation()
  const organization = useQmsStore((s) => s.organization)
  const certifications = useQmsStore((s) => s.certifications)
  const year = new Date().getFullYear()

  return (
    <footer className="border-t border-themed surface-card">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-8 lg:flex-row">
          <div className="max-w-sm">
            <Link to="/" className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white">
                <IconBase name="shield-check" size={18} />
              </span>
              <span className="text-lg font-bold text-heading">{t('brand')}</span>
            </Link>
            <p className="mt-4 text-sm text-muted">{t('landing.footer.tagline')}</p>
            <p className="mt-3 text-xs text-muted">
              {organization.name} · {organization.unit}
            </p>
          </div>
          <div className="flex flex-wrap gap-x-10 gap-y-2 text-sm">
            <Link to="/" className="text-muted transition hover:text-brand-600">
              {t('nav.home')}
            </Link>
            <Link to="/certificacoes" className="text-muted transition hover:text-brand-600">
              {t('nav.certifications')}
            </Link>
            <Link to="/politica" className="text-muted transition hover:text-brand-600">
              {t('nav.policy')}
            </Link>
            <Link to="/reportar" className="text-muted transition hover:text-brand-600">
              {t('nav.report')}
            </Link>
            <Link to="/contato" className="text-muted transition hover:text-brand-600">
              {t('nav.contact')}
            </Link>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap gap-2">
          {certifications.map((c) => (
            <span
              key={c.id}
              className="inline-flex items-center gap-1.5 rounded-full border border-themed px-3 py-1 text-xs text-muted"
            >
              <IconBase name="award" size={13} className="text-brand-500" />
              {c.standard}
            </span>
          ))}
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-themed pt-6 sm:flex-row">
          <p className="text-xs text-muted">
            © {year} {t('brand')}. {t('landing.footer.rights')}
          </p>
          <div className="flex items-center gap-3">
            {['linkedin', 'globe', 'mail'].map((icon) => (
              <a
                key={icon}
                href="#"
                aria-label={icon}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-themed text-muted transition hover:text-brand-500"
              >
                <IconBase name={icon} size={16} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
