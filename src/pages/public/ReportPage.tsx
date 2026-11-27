import { useState } from 'react'
import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import IconBase from '@/components/ui/IconBase'
import SwitchToggle from '@/components/ui/SwitchToggle'
import { TextField, TextAreaField, SelectField } from '@/components/ui/FormikField'
import { useUiStore } from '@/stores/ui'
import { useQmsStore } from '@/stores/qms'
import type { NcSeverity } from '@/data/types'

const SEVERITIES: NcSeverity[] = ['baixa', 'media', 'alta', 'critica']

/** Prazo sugerido por severidade — quanto mais grave, menos tempo. */
const DUE_BY_SEVERITY: Record<NcSeverity, number> = { critica: 15, alta: 30, media: 45, baixa: 60 }

export default function ReportPage() {
  const { t } = useTranslation()
  usePageTitle(t('report.pageTitle'))

  const notifySuccess = useUiStore((s) => s.notifySuccess)
  const processes = useQmsStore((s) => s.processes)
  const openNc = useQmsStore((s) => s.openNc)

  const [anonymous, setAnonymous] = useState(false)
  const [attachment, setAttachment] = useState<string | null>(null)
  const [created, setCreated] = useState<string | null>(null)

  const schema = Yup.object({
    title: Yup.string().min(5, t('validation.min', { count: 5 })).required(t('validation.required')),
    description: Yup.string().min(20, t('validation.min', { count: 20 })).required(t('validation.required')),
    processId: Yup.string().required(t('validation.required')),
    severity: Yup.string().required(t('validation.required')),
    location: Yup.string().min(3, t('validation.min', { count: 3 })).required(t('validation.required')),
    name: Yup.string().when([], {
      is: () => !anonymous,
      then: (s) => s.min(3, t('validation.min', { count: 3 })).required(t('validation.required')),
      otherwise: (s) => s.optional(),
    }),
    email: Yup.string().when([], {
      is: () => !anonymous,
      then: (s) => s.email(t('validation.email')).required(t('validation.required')),
      otherwise: (s) => s.optional(),
    }),
  })

  if (created) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="surface-card rounded-2xl border p-8 text-center shadow-theme-sm">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-success-50 text-success-600 dark:bg-success-500/15">
            <IconBase name="check-circle" size={30} />
          </span>
          <h1 className="mt-6 text-xl font-bold text-heading">{t('report.successTitle')}</h1>
          <p className="mt-2 text-sm text-muted">{t('report.successDesc', { code: created })}</p>
          <p className="mt-4 rounded-xl border border-dashed border-themed px-4 py-3 text-sm text-body">
            {anonymous ? t('report.successAnonymous') : t('report.successIdentified')}
          </p>
          <button
            type="button"
            onClick={() => {
              setCreated(null)
              setAttachment(null)
            }}
            className="focus-ring mt-6 inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            <IconBase name="plus" size={16} />
            {t('report.another')}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <header className="max-w-2xl">
        <p className="text-xs font-semibold tracking-wider text-brand-500 uppercase">{t('report.eyebrow')}</p>
        <h1 className="mt-2 text-title-sm font-bold text-heading sm:text-title-md">{t('report.pageTitle')}</h1>
        <p className="mt-3 text-muted">{t('report.subtitle')}</p>
      </header>

      <div className="mt-10 grid gap-8 lg:grid-cols-5">
        <div className="min-w-0 lg:col-span-3">
          <div className="surface-card rounded-2xl border border-themed p-6 shadow-theme-sm md:p-8">
            <Formik
              initialValues={{
                title: '',
                description: '',
                processId: String(processes[0]?.id ?? 1),
                severity: 'media',
                location: '',
                name: '',
                email: '',
              }}
              validationSchema={schema}
              onSubmit={(values, { resetForm }) => {
                const severity = values.severity as NcSeverity
                const nc = openNc({
                  title: values.title,
                  description:
                    values.description + (attachment ? '\n\n' + t('report.attached', { file: attachment }) : ''),
                  processId: Number(values.processId),
                  origin: 'publico',
                  severity,
                  location: values.location,
                  evidence: attachment ?? t('report.noAttachment'),
                  openedById: null,
                  anonymous,
                  dueInDays: DUE_BY_SEVERITY[severity],
                })
                notifySuccess(t('report.success', { code: nc.code }))
                setCreated(nc.code)
                resetForm()
              }}
            >
              {({ isSubmitting }) => (
                <Form className="space-y-5">
                  <TextField name="title" label={t('report.form.title')} placeholder={t('report.form.titlePlaceholder')} />
                  <TextAreaField
                    name="description"
                    label={t('report.form.description')}
                    rows={5}
                    placeholder={t('report.form.descriptionPlaceholder')}
                  />
                  <div className="grid gap-5 sm:grid-cols-2">
                    <SelectField name="processId" label={t('report.form.process')}>
                      {processes.map((p) => (
                        <option key={p.id} value={String(p.id)}>
                          {p.name}
                        </option>
                      ))}
                    </SelectField>
                    <SelectField name="severity" label={t('report.form.severity')}>
                      {SEVERITIES.map((s) => (
                        <option key={s} value={s}>
                          {t('severities.' + s)}
                        </option>
                      ))}
                    </SelectField>
                  </div>
                  <TextField
                    name="location"
                    label={t('report.form.location')}
                    placeholder={t('report.form.locationPlaceholder')}
                  />

                  {/* Anexo — a demonstração guarda apenas o nome do arquivo. */}
                  <div>
                    <span className="mb-1.5 block text-sm font-medium text-heading">{t('report.form.attachment')}</span>
                    <label className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border border-dashed border-themed px-4 py-6 text-center transition hover:border-brand-400">
                      <IconBase name="paperclip" size={20} className="text-brand-500" />
                      <span className="text-sm text-body">{attachment ?? t('report.form.attachmentCta')}</span>
                      <span className="text-xs text-muted">{t('report.form.attachmentHint')}</span>
                      <input
                        type="file"
                        className="hidden"
                        onChange={(e) => setAttachment(e.target.files?.[0]?.name ?? null)}
                      />
                    </label>
                    {attachment && (
                      <button
                        type="button"
                        onClick={() => setAttachment(null)}
                        className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-error-500"
                      >
                        <IconBase name="trash" size={13} />
                        {t('report.form.removeAttachment')}
                      </button>
                    )}
                  </div>

                  {/* Anonimato — quando ligado, o autor nem chega a ser gravado. */}
                  <div className="rounded-xl border border-themed p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-heading">{t('report.form.anonymous')}</p>
                        <p className="mt-0.5 text-xs text-muted">{t('report.form.anonymousHint')}</p>
                      </div>
                      <SwitchToggle checked={anonymous} onChange={setAnonymous} />
                    </div>

                    {!anonymous && (
                      <div className="mt-4 grid gap-5 sm:grid-cols-2">
                        <TextField name="name" label={t('report.form.name')} placeholder={t('report.form.namePlaceholder')} />
                        <TextField
                          name="email"
                          type="email"
                          label={t('report.form.email')}
                          placeholder={t('report.form.emailPlaceholder')}
                        />
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="focus-ring flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-60"
                  >
                    <IconBase name="send" size={16} />
                    {t('report.form.submit')}
                  </button>
                </Form>
              )}
            </Formik>
          </div>
        </div>

        <aside className="min-w-0 space-y-5 lg:col-span-2">
          <div className="surface-card rounded-2xl border p-5">
            <h2 className="text-sm font-semibold text-heading">{t('report.side.flowTitle')}</h2>
            <ol className="mt-4 space-y-4">
              {['received', 'analysed', 'planned', 'verified'].map((key, index) => (
                <li key={key} className="flex gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-bold text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
                    {index + 1}
                  </span>
                  <p className="text-sm text-muted">{t('report.side.' + key)}</p>
                </li>
              ))}
            </ol>
          </div>

          <div className="surface-card rounded-2xl border p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-heading">
              <IconBase name="shield" size={16} className="text-brand-500" />
              {t('report.side.privacyTitle')}
            </h2>
            <p className="mt-2 text-sm text-muted">{t('report.side.privacyDesc')}</p>
          </div>

          <div className="rounded-2xl border border-warning-200 bg-warning-50/60 p-5 dark:border-warning-500/30 dark:bg-warning-500/10">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-heading">
              <IconBase name="alert-triangle" size={16} className="text-warning-600" />
              {t('report.side.urgentTitle')}
            </h2>
            <p className="mt-2 text-sm text-muted">{t('report.side.urgentDesc')}</p>
          </div>
        </aside>
      </div>
    </div>
  )
}
