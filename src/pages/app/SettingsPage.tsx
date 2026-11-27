import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import PageHeader from '@/components/app/PageHeader'
import Tabs from '@/components/ui/Tabs'
import IconBase from '@/components/ui/IconBase'
import Avatar from '@/components/ui/Avatar'
import SwitchToggle from '@/components/ui/SwitchToggle'
import Badge from '@/components/ui/Badge'
import { usePageTitle } from '@/hooks/usePageTitle'
import { LANGUAGES } from '@/i18n'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import { useQmsStore } from '@/stores/qms'
import { personById, roleById } from '@/data/query'

const control =
  'focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body placeholder:text-muted'

const ICON_CHOICES = ['factory', 'briefcase', 'truck', 'wrench', 'shield-check', 'users', 'package', 'sliders']

export default function SettingsPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('settings.pageTitle'))

  const user = useAuthStore((s) => s.user)
  const updateProfile = useAuthStore((s) => s.updateProfile)
  const darkMode = useUiStore((s) => s.darkMode)
  const setDarkMode = useUiStore((s) => s.setDarkMode)
  const notifySuccess = useUiStore((s) => s.notifySuccess)
  const notifyWarning = useUiStore((s) => s.notifyWarning)

  const organization = useQmsStore((s) => s.organization)
  const updateOrganization = useQmsStore((s) => s.updateOrganization)
  const processes = useQmsStore((s) => s.processes)
  const people = useQmsStore((s) => s.people)
  const roles = useQmsStore((s) => s.roles)
  const standards = useQmsStore((s) => s.standards)
  const addProcess = useQmsStore((s) => s.addProcess)
  const updateProcess = useQmsStore((s) => s.updateProcess)
  const removeProcess = useQmsStore((s) => s.removeProcess)
  const reset = useQmsStore((s) => s.reset)

  const [tab, setTab] = useState(0)
  const [profile, setProfile] = useState({ name: user?.name ?? '', email: user?.email ?? '', role: user?.role ?? '' })
  const [org, setOrg] = useState(organization)
  const [newProcess, setNewProcess] = useState({ name: '', ownerId: people[0]?.id ?? 1, icon: 'factory' })

  const profilePanel = (
    <div className="surface-card max-w-2xl rounded-2xl border p-6">
      <div className="flex items-center gap-4">
        <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-500 text-xl font-bold text-white">
          {(user?.name ?? '?')
            .split(' ')
            .slice(0, 2)
            .map((w) => w[0]?.toUpperCase())
            .join('')}
        </span>
        <div className="min-w-0">
          <p className="text-lg font-semibold text-heading">{user?.name ?? t('common.guest')}</p>
          <p className="truncate text-sm text-muted">{user?.email ?? ''}</p>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-heading" htmlFor="profile-name">
            {t('settings.name')}
          </label>
          <input
            id="profile-name"
            value={profile.name}
            onChange={(e) => setProfile({ ...profile, name: e.target.value })}
            className={control}
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-heading" htmlFor="profile-email">
            {t('settings.email')}
          </label>
          <input
            id="profile-email"
            type="email"
            value={profile.email}
            onChange={(e) => setProfile({ ...profile, email: e.target.value })}
            className={control}
          />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-sm font-medium text-heading" htmlFor="profile-role">
            {t('settings.role')}
          </label>
          <input
            id="profile-role"
            value={profile.role}
            onChange={(e) => setProfile({ ...profile, role: e.target.value })}
            className={control}
          />
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          updateProfile(profile)
          notifySuccess(t('settings.savedProfile'))
        }}
        className="focus-ring mt-6 inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
      >
        <IconBase name="check" size={16} />
        {t('common.save')}
      </button>
    </div>
  )

  const orgPanel = (
    <div className="surface-card max-w-3xl rounded-2xl border p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-heading" htmlFor="org-name">
            {t('settings.orgName')}
          </label>
          <input id="org-name" value={org.name} onChange={(e) => setOrg({ ...org, name: e.target.value })} className={control} />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-heading" htmlFor="org-doc">
            {t('settings.orgDoc')}
          </label>
          <input id="org-doc" value={org.cnpj} onChange={(e) => setOrg({ ...org, cnpj: e.target.value })} className={control} />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-heading" htmlFor="org-site">
            {t('settings.orgSite')}
          </label>
          <input id="org-site" value={org.site} onChange={(e) => setOrg({ ...org, site: e.target.value })} className={control} />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-heading" htmlFor="org-unit">
            {t('settings.orgUnit')}
          </label>
          <input id="org-unit" value={org.unit} onChange={(e) => setOrg({ ...org, unit: e.target.value })} className={control} />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-sm font-medium text-heading" htmlFor="org-scope">
            {t('settings.orgScope')}
          </label>
          <textarea
            id="org-scope"
            rows={3}
            value={org.scope}
            onChange={(e) => setOrg({ ...org, scope: e.target.value })}
            className={control}
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-heading" htmlFor="org-policy">
            {t('settings.policyVersion')}
          </label>
          <input
            id="org-policy"
            value={org.policyVersion}
            onChange={(e) => setOrg({ ...org, policyVersion: e.target.value })}
            className={control}
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-heading" htmlFor="org-lead">
            {t('settings.qualityLead')}
          </label>
          <select
            id="org-lead"
            value={org.qualityLeadId}
            onChange={(e) => setOrg({ ...org, qualityLeadId: Number(e.target.value) })}
            className={control}
          >
            {people.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          updateOrganization(org)
          notifySuccess(t('settings.savedOrg'))
        }}
        className="focus-ring mt-6 inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
      >
        <IconBase name="check" size={16} />
        {t('common.save')}
      </button>
    </div>
  )

  const processPanel = (
    <div className="space-y-6">
      <div className="surface-card rounded-2xl border p-5">
        <h3 className="text-sm font-semibold text-heading">{t('settings.newProcess')}</h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-1">
            <label className="mb-1.5 block text-xs font-medium text-muted" htmlFor="proc-name">
              {t('settings.processName')}
            </label>
            <input
              id="proc-name"
              value={newProcess.name}
              onChange={(e) => setNewProcess({ ...newProcess, name: e.target.value })}
              placeholder={t('settings.processPlaceholder')}
              className={control}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted" htmlFor="proc-owner">
              {t('settings.processOwner')}
            </label>
            <select
              id="proc-owner"
              value={newProcess.ownerId}
              onChange={(e) => setNewProcess({ ...newProcess, ownerId: Number(e.target.value) })}
              className={control}
            >
              {people.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted" htmlFor="proc-icon">
              {t('settings.processIcon')}
            </label>
            <select
              id="proc-icon"
              value={newProcess.icon}
              onChange={(e) => setNewProcess({ ...newProcess, icon: e.target.value })}
              className={control}
            >
              {ICON_CHOICES.map((icon) => (
                <option key={icon} value={icon}>
                  {icon}
                </option>
              ))}
            </select>
          </div>
        </div>
        <button
          type="button"
          disabled={newProcess.name.trim().length < 3}
          onClick={() => {
            addProcess({
              name: newProcess.name.trim(),
              ownerId: newProcess.ownerId,
              color: '#465fff',
              icon: newProcess.icon,
              description: '',
            })
            notifySuccess(t('settings.processAdded'))
            setNewProcess({ name: '', ownerId: people[0]?.id ?? 1, icon: 'factory' })
          }}
          className="focus-ring mt-4 inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-50"
        >
          <IconBase name="plus" size={16} />
          {t('settings.addProcess')}
        </button>
      </div>

      <ul className="grid gap-4 md:grid-cols-2">
        {processes.map((process) => {
          const owner = personById(people, process.ownerId)
          return (
            <li key={process.id} className="surface-card rounded-2xl border p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                    style={{ backgroundColor: process.color + '1f', color: process.color }}
                  >
                    <IconBase name={process.icon} size={18} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-heading">{process.name}</p>
                    <p className="mt-0.5 text-xs text-muted">{process.slug}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    removeProcess(process.id)
                    notifyWarning(t('settings.processRemoved'))
                  }}
                  aria-label={t('common.delete')}
                  className="focus-ring flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-error-500"
                >
                  <IconBase name="trash" size={14} />
                </button>
              </div>

              <label className="mt-4 mb-1.5 block text-xs font-medium text-muted" htmlFor={'owner-' + process.id}>
                {t('settings.processOwner')}
              </label>
              <div className="flex items-center gap-2">
                <Avatar src={owner?.avatar} name={owner?.name} size="sm" />
                <select
                  id={'owner-' + process.id}
                  value={process.ownerId}
                  onChange={(e) => updateProcess(process.id, { ownerId: Number(e.target.value) })}
                  className={control}
                >
                  {people.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )

  const standardsPanel = (
    <div className="space-y-4">
      {standards.map((standard) => (
        <div key={standard.id} className="surface-card rounded-2xl border p-5">
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
              <IconBase name="book" size={20} />
            </span>
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-heading">{standard.code}</h3>
              <p className="text-xs text-muted">{standard.name}</p>
            </div>
            <Badge color="gray">{t('settings.clauseCount', { count: standard.clauses.length })}</Badge>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {standard.clauses.map((clause) => (
              <span
                key={clause.code}
                title={clause.title}
                className="inline-flex items-center gap-1.5 rounded-lg border border-themed px-2.5 py-1 text-xs text-muted"
              >
                <span className="font-semibold text-body">{clause.code}</span>
                <span className="hidden max-w-[12rem] truncate sm:inline">{clause.title}</span>
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  )

  const appearancePanel = (
    <div className="max-w-2xl space-y-6">
      <div className="surface-card rounded-2xl border p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-heading">{t('settings.darkMode')}</h3>
            <p className="mt-0.5 text-xs text-muted">{t('settings.darkModeHint')}</p>
          </div>
          <SwitchToggle checked={darkMode} onChange={setDarkMode} />
        </div>
      </div>

      <div className="surface-card rounded-2xl border p-5">
        <h3 className="text-sm font-semibold text-heading">{t('settings.language')}</h3>
        <p className="mt-0.5 text-xs text-muted">{t('settings.languageHint')}</p>
        <div className="mt-4 grid gap-2 sm:grid-cols-3">
          {LANGUAGES.map((lang) => (
            <button
              key={lang.code}
              type="button"
              onClick={() => i18n.changeLanguage(lang.code)}
              aria-pressed={i18n.language === lang.code}
              className={`flex items-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium transition ${
                i18n.language === lang.code
                  ? 'border-brand-500 bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400'
                  : 'border-themed text-body hover:text-heading'
              }`}
            >
              <span aria-hidden>{lang.flag}</span>
              {lang.label}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-error-200 p-5 dark:border-error-500/30">
        <h3 className="text-sm font-semibold text-heading">{t('settings.resetTitle')}</h3>
        <p className="mt-0.5 text-xs text-muted">{t('settings.resetHint')}</p>
        <button
          type="button"
          onClick={() => {
            reset()
            notifyWarning(t('settings.resetDone'))
          }}
          className="focus-ring mt-4 inline-flex h-10 items-center gap-2 rounded-lg border border-error-300 px-4 text-sm font-medium text-error-600 transition hover:bg-error-50 dark:border-error-500/40 dark:text-error-500 dark:hover:bg-error-500/10"
        >
          <IconBase name="refresh-cw" size={16} />
          {t('settings.reset')}
        </button>
      </div>

      <div className="surface-card rounded-2xl border p-5">
        <h3 className="text-sm font-semibold text-heading">{t('settings.rolesTitle')}</h3>
        <ul className="mt-4 space-y-2">
          {roles.map((role) => (
            <li key={role.id} className="flex items-center justify-between gap-3 rounded-lg border border-themed px-3 py-2">
              <span className="text-sm text-body">{role.name}</span>
              <span className="text-xs text-muted">
                {t('trainings.headcount', { count: people.filter((p) => p.roleId === role.id).length })}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-muted">
          {t('settings.rolesHint', { role: roleById(roles, 1)?.name ?? '' })}
        </p>
      </div>
    </div>
  )

  return (
    <>
      <PageHeader
        title={t('settings.pageTitle')}
        subtitle={t('settings.pageSubtitle')}
        crumbs={[{ label: t('brand'), href: '/app', icon: 'shield-check' }, { label: t('settings.pageTitle') }]}
      />

      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { label: t('settings.tabs.profile'), icon: 'user', content: profilePanel },
          { label: t('settings.tabs.organization'), icon: 'building', content: orgPanel },
          { label: t('settings.tabs.processes'), icon: 'factory', content: processPanel },
          { label: t('settings.tabs.standards'), icon: 'book', content: standardsPanel },
          { label: t('settings.tabs.appearance'), icon: 'sliders', content: appearancePanel },
        ]}
      />
    </>
  )
}
