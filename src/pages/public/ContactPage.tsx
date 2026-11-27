import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import { useTranslation } from 'react-i18next'
import IconBase from '@/components/ui/IconBase'
import { TextField, TextAreaField, SelectField, CheckboxField } from '@/components/ui/FormikField'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useUiStore } from '@/stores/ui'
import { useQmsStore } from '@/stores/qms'

const SUBJECTS = ['supplier', 'audit', 'certificate', 'other']

export default function ContactPage() {
  const { t } = useTranslation()
  usePageTitle(t('contact.title'))

  const notifySuccess = useUiStore((s) => s.notifySuccess)
  const organization = useQmsStore((s) => s.organization)

  const channels = [
    { icon: 'mail', labelKey: 'contact.channels.email', value: 'qualidade [arroba] conforme.com.br' },
    { icon: 'phone', labelKey: 'contact.channels.phone', value: '(11) 4002-8922' },
    { icon: 'map-pin', labelKey: 'contact.channels.address', value: organization.unit },
  ]

  const schema = Yup.object({
    name: Yup.string().min(3, t('validation.min', { count: 3 })).required(t('validation.required')),
    company: Yup.string().required(t('validation.required')),
    email: Yup.string().email(t('validation.email')).required(t('validation.required')),
    subject: Yup.string().required(t('validation.required')),
    message: Yup.string().min(10, t('validation.min', { count: 10 })).required(t('validation.required')),
    accept: Yup.boolean().oneOf([true], t('validation.accept')),
  })

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <header className="max-w-2xl">
        <p className="text-xs font-semibold tracking-wider text-brand-500 uppercase">{t('contact.eyebrow')}</p>
        <h1 className="mt-2 text-title-sm font-bold text-heading sm:text-title-md">{t('contact.title')}</h1>
        <p className="mt-3 text-muted">{t('contact.subtitle')}</p>
      </header>

      <div className="mt-10 grid gap-8 lg:grid-cols-5">
        <div className="min-w-0 lg:col-span-3">
          <div className="surface-card rounded-2xl border border-themed p-6 shadow-theme-sm md:p-8">
            <Formik
              initialValues={{ name: '', company: '', email: '', subject: '', message: '', accept: false }}
              validationSchema={schema}
              onSubmit={(_values, { resetForm }) => {
                notifySuccess(t('contact.success'))
                resetForm()
              }}
            >
              {({ isSubmitting }) => (
                <Form className="space-y-5">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <TextField name="name" label={t('contact.form.name')} placeholder={t('contact.form.namePlaceholder')} />
                    <TextField
                      name="company"
                      label={t('contact.form.company')}
                      placeholder={t('contact.form.companyPlaceholder')}
                    />
                  </div>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <TextField
                      name="email"
                      type="email"
                      label={t('contact.form.email')}
                      placeholder={t('contact.form.emailPlaceholder')}
                    />
                    <SelectField name="subject" label={t('contact.form.subject')}>
                      <option value="">{t('contact.form.subjectPlaceholder')}</option>
                      {SUBJECTS.map((s) => (
                        <option key={s} value={s}>
                          {t('contact.subjects.' + s)}
                        </option>
                      ))}
                    </SelectField>
                  </div>
                  <TextAreaField
                    name="message"
                    rows={5}
                    label={t('contact.form.message')}
                    placeholder={t('contact.form.messagePlaceholder')}
                  />
                  <CheckboxField name="accept" label={t('contact.form.accept')} />
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="focus-ring flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-60"
                  >
                    <IconBase name="send" size={16} />
                    {t('contact.form.submit')}
                  </button>
                </Form>
              )}
            </Formik>
          </div>
        </div>

        <aside className="min-w-0 space-y-5 lg:col-span-2">
          <div className="surface-card rounded-2xl border p-5">
            <h2 className="text-sm font-semibold text-heading">{t('contact.channelsTitle')}</h2>
            <ul className="mt-4 space-y-4">
              {channels.map((c) => (
                <li key={c.labelKey} className="flex gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                    <IconBase name={c.icon} size={18} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs text-muted">{t(c.labelKey)}</p>
                    <p className="text-sm font-medium break-words text-heading">{c.value}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="surface-card rounded-2xl border p-5">
            <h2 className="text-sm font-semibold text-heading">{t('contact.orgTitle')}</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="text-xs text-muted">{t('contact.orgName')}</dt>
                <dd className="text-body">{organization.name}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted">{t('contact.orgDoc')}</dt>
                <dd className="text-body">{organization.cnpj}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted">{t('contact.orgScope')}</dt>
                <dd className="text-body">{organization.scope}</dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </div>
  )
}
