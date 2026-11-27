import { useEffect, lazy, Suspense, type ReactNode } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import PublicLayout from '@/components/layout/PublicLayout'
import AppLayout from '@/components/layout/AppLayout'
import { useUiStore } from '@/stores/ui'
import { useAuthStore } from '@/stores/auth'

// Site público
const HomePage = lazy(() => import('@/pages/public/HomePage'))
const CertificationsPage = lazy(() => import('@/pages/public/CertificationsPage'))
const PolicyPage = lazy(() => import('@/pages/public/PolicyPage'))
const ReportPage = lazy(() => import('@/pages/public/ReportPage'))
const ContactPage = lazy(() => import('@/pages/public/ContactPage'))

// Autenticação (layout em branco)
const LoginPage = lazy(() => import('@/pages/public/LoginPage'))
const RegisterPage = lazy(() => import('@/pages/public/RegisterPage'))

// SGQ (área logada)
const DashboardPage = lazy(() => import('@/pages/app/DashboardPage'))
const NcListPage = lazy(() => import('@/pages/app/NcListPage'))
const NcDetailPage = lazy(() => import('@/pages/app/NcDetailPage'))
const AuditsPage = lazy(() => import('@/pages/app/AuditsPage'))
const DocsPage = lazy(() => import('@/pages/app/DocsPage'))
const IndicatorsPage = lazy(() => import('@/pages/app/IndicatorsPage'))
const TrainingsPage = lazy(() => import('@/pages/app/TrainingsPage'))
const SettingsPage = lazy(() => import('@/pages/app/SettingsPage'))
const NotFoundPage = lazy(() => import('@/pages/app/NotFoundPage'))

function RequireAuth({ children }: { children: ReactNode }) {
  const isAuth = useAuthStore((s) => s.isAuthenticated())
  const location = useLocation()
  if (!isAuth) {
    return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />
  }
  return <>{children}</>
}

function PageLoader() {
  return (
    <div
      className="flex h-screen w-full items-center justify-center"
      style={{ backgroundColor: 'var(--tx-body-bg)' }}
    >
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
    </div>
  )
}

export default function App() {
  const applyTheme = useUiStore((s) => s.applyTheme)

  useEffect(() => {
    applyTheme()
    document.title = 'Conforme — Qualidade & ISO'
  }, [applyTheme])

  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Site público */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/certificacoes" element={<CertificationsPage />} />
          <Route path="/politica" element={<PolicyPage />} />
          <Route path="/reportar" element={<ReportPage />} />
          <Route path="/contato" element={<ContactPage />} />
        </Route>

        {/* Autenticação */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/registro" element={<RegisterPage />} />

        {/* SGQ */}
        <Route
          path="/app"
          element={
            <RequireAuth>
              <AppLayout />
            </RequireAuth>
          }
        >
          <Route index element={<DashboardPage />} />
          <Route path="nao-conformidades" element={<NcListPage />} />
          <Route path="nao-conformidades/:id" element={<NcDetailPage />} />
          <Route path="auditorias" element={<AuditsPage />} />
          <Route path="documentos" element={<DocsPage />} />
          <Route path="indicadores" element={<IndicatorsPage />} />
          <Route path="treinamentos" element={<TrainingsPage />} />
          <Route path="configuracoes" element={<SettingsPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  )
}
