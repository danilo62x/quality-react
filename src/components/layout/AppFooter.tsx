import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

export default function AppFooter() {
  const { t } = useTranslation()
  const year = new Date().getFullYear()
  return (
    <footer className="surface-header border-t px-4 py-4 md:px-6 2xl:px-10">
      <div className="flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-center">
        <p className="text-xs text-muted">
          © {year} {t('brand')}. {t('landing.footer.rights')}
        </p>
        <div className="flex items-center gap-4 text-xs text-muted">
          <Link to="/politica" className="hover:text-brand-500">
            {t('nav.policy')}
          </Link>
          <Link to="/certificacoes" className="hover:text-brand-500">
            {t('nav.certifications')}
          </Link>
          <Link to="/reportar" className="hover:text-brand-500">
            {t('nav.report')}
          </Link>
        </div>
      </div>
    </footer>
  )
}
