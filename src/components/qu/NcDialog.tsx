import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import ModalBase from '@/components/ui/ModalBase'
import type { NcOrigin, NcSeverity, Person, Process } from '@/data/types'
import type { NewNcInput } from '@/stores/qms'

const ORIGINS: NcOrigin[] = ['processo', 'cliente', 'fornecedor', 'auditoria', 'publico']
const SEVERITIES: NcSeverity[] = ['baixa', 'media', 'alta', 'critica']

/** Prazo sugerido por severidade — quanto mais grave, menos tempo. */
const DUE_BY_SEVERITY: Record<NcSeverity, number> = { critica: 15, alta: 30, media: 45, baixa: 60 }

const control =
  'focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body placeholder:text-muted'

interface Props {
  open: boolean
  onClose: () => void
  processes: Process[]
  people: Person[]
  onSubmit: (data: NewNcInput) => void
}

/** Abertura de NC pela área logada — o registro nasce sem causa e sem ações. */
export default function NcDialog({ open, onClose, processes, people, onSubmit }: Props) {
  const { t } = useTranslation()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [processId, setProcessId] = useState(processes[0]?.id ?? 1)
  const [origin, setOrigin] = useState<NcOrigin>('processo')
  const [severity, setSeverity] = useState<NcSeverity>('media')
  const [location, setLocation] = useState('')
  const [evidence, setEvidence] = useState('')
  const [openedById, setOpenedById] = useState(people[0]?.id ?? 1)
  const [touched, setTouched] = useState(false)

  useEffect(() => {
    if (!open) return
    setTitle('')
    setDescription('')
    setProcessId(processes[0]?.id ?? 1)
    setOrigin('processo')
    setSeverity('media')
    setLocation('')
    setEvidence('')
    setOpenedById(people[0]?.id ?? 1)
    setTouched(false)
  }, [open, processes, people])

  const titleInvalid = title.trim().length < 5
  const descInvalid = description.trim().length < 10

  function submit() {
    setTouched(true)
    if (titleInvalid || descInvalid) return
    onSubmit({
      title: title.trim(),
      description: description.trim(),
      processId,
      origin,
      severity,
      location: location.trim(),
      evidence: evidence.trim(),
      openedById,
      anonymous: false,
      dueInDays: DUE_BY_SEVERITY[severity],
    })
    onClose()
  }

  return (
    <ModalBase
      open={open}
      onClose={onClose}
      title={t('ncs.newTitle')}
      subtitle={t('ncs.newSubtitle')}
      size="xl"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="focus-ring rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body"
          >
            {t('common.cancel')}
          </button>
          <button
            type="button"
            onClick={submit}
            className="focus-ring rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600"
          >
            {t('ncs.open')}
          </button>
        </>
      }
    >
      <div className="space-y-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-heading" htmlFor="nc-title">
            {t('ncs.title')}
          </label>
          <input
            id="nc-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t('ncs.titlePlaceholder')}
            className={`${control} ${touched && titleInvalid ? 'border-error-500' : ''}`}
          />
          {touched && titleInvalid && <p className="mt-1 text-xs text-error-500">{t('validation.min', { count: 5 })}</p>}
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-heading" htmlFor="nc-desc">
            {t('ncs.description')}
          </label>
          <textarea
            id="nc-desc"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={t('ncs.descriptionPlaceholder')}
            className={`${control} ${touched && descInvalid ? 'border-error-500' : ''}`}
          />
          {touched && descInvalid && <p className="mt-1 text-xs text-error-500">{t('validation.min', { count: 10 })}</p>}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-heading" htmlFor="nc-process">
              {t('ncs.process')}
            </label>
            <select
              id="nc-process"
              value={processId}
              onChange={(e) => setProcessId(Number(e.target.value))}
              className={control}
            >
              {processes.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-heading" htmlFor="nc-origin">
              {t('ncs.origin')}
            </label>
            <select
              id="nc-origin"
              value={origin}
              onChange={(e) => setOrigin(e.target.value as NcOrigin)}
              className={control}
            >
              {ORIGINS.map((o) => (
                <option key={o} value={o}>
                  {t('origins.' + o)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-heading" htmlFor="nc-severity">
              {t('ncs.severity')}
            </label>
            <select
              id="nc-severity"
              value={severity}
              onChange={(e) => setSeverity(e.target.value as NcSeverity)}
              className={control}
            >
              {SEVERITIES.map((s) => (
                <option key={s} value={s}>
                  {t('severities.' + s)}
                </option>
              ))}
            </select>
            <p className="mt-1 text-xs text-muted">{t('ncs.dueHint', { count: DUE_BY_SEVERITY[severity] })}</p>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-heading" htmlFor="nc-owner">
              {t('ncs.openedBy')}
            </label>
            <select
              id="nc-owner"
              value={openedById}
              onChange={(e) => setOpenedById(Number(e.target.value))}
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

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-heading" htmlFor="nc-location">
              {t('ncs.location')}
            </label>
            <input
              id="nc-location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder={t('ncs.locationPlaceholder')}
              className={control}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-heading" htmlFor="nc-evidence">
              {t('ncs.evidence')}
            </label>
            <input
              id="nc-evidence"
              value={evidence}
              onChange={(e) => setEvidence(e.target.value)}
              placeholder={t('ncs.evidencePlaceholder')}
              className={control}
            />
          </div>
        </div>
      </div>
    </ModalBase>
  )
}
