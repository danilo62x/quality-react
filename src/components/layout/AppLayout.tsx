import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useUiStore } from '@/stores/ui'
import { useQmsStore } from '@/stores/qms'
import AppSidebar from './AppSidebar'
import AppHeader from './AppHeader'
import AppFooter from './AppFooter'
import ToastStack from '@/components/ui/ToastStack'
import NcDialog from '@/components/qu/NcDialog'

export default function AppLayout() {
  const { t } = useTranslation()
  const sidebarMobileOpen = useUiStore((s) => s.sidebarMobileOpen)
  const toggleSidebarMobile = useUiStore((s) => s.toggleSidebarMobile)
  const notifySuccess = useUiStore((s) => s.notifySuccess)
  const processes = useQmsStore((s) => s.processes)
  const people = useQmsStore((s) => s.people)
  const openNc = useQmsStore((s) => s.openNc)

  const [ncOpen, setNcOpen] = useState(false)

  return (
    <div className="flex h-screen overflow-hidden" style={{ backgroundColor: 'var(--tx-body-bg)' }}>
      <AppSidebar />

      {sidebarMobileOpen && (
        <div className="fixed inset-0 z-40 bg-gray-900/50 lg:hidden" onClick={() => toggleSidebarMobile(false)} />
      )}

      <div className="relative flex flex-1 flex-col overflow-x-hidden overflow-y-auto">
        <AppHeader onNewNc={() => setNcOpen(true)} />
        <main className="flex-1">
          <div className="mx-auto max-w-screen-2xl p-4 md:p-6 2xl:p-10">
            <Outlet />
          </div>
        </main>
        <AppFooter />
      </div>

      <NcDialog
        open={ncOpen}
        onClose={() => setNcOpen(false)}
        processes={processes}
        people={people}
        onSubmit={(data) => {
          const nc = openNc(data)
          notifySuccess(t('ncs.created', { code: nc.code }))
        }}
      />

      <ToastStack />
    </div>
  )
}
