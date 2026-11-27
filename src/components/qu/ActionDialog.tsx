import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import ModalBase from '@/components/ui/ModalBase'
import type { Action, ActionKind, Person } from '@/data/types'
import type { NewActionInput } from '@/stores/qms'

const KINDS: ActionKind[] = ['contencao', 'corretiva', 'preventiva']

function inDays(days: number): string {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}

const control =
  'focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body placeholder:text-muted'

interface NewProps {
  open: boolean
  onClose: () => void
  people: Person[]
  onSubmit: (data: NewActionInput) => void
}

/** Nova ação do plano: tipo, o quê, responsável e prazo. */
export function NewActionDialog({ open, onClose, people, onSubmit }: NewProps) {
  const { t } = useTranslation()
  const [kind, setKind] = useState<ActionKind>('corretiva')
  const [what, setWhat] = useState('')
  const [ownerId, setOwnerId] = useState(people[0]?.id ?? 1)
  const [dueAt, setDueAt] = useState(inDays(30))
  const [touched, setTouched] = useState(false)

  useEffect(() => {
    if (!open) return
    setKind('corretiva')
    setWhat('')
    setOwnerId(people[0]?.id ?? 1)
    setDueAt(inDays(30))
    setTouched(false)
  }, [open, people])

  const invalid = what.trim().length < 5

  function submit() {
    setTouched(true)
    if (invalid) return
    onSubmit({ kind, what: what.trim(), ownerId, dueAt: new Date(dueAt + 'T12:00:00').toISOString() })
    onClose()
  }

  return (
    <ModalBase
      open={open}
      onClose={onClose}
      title={t('actions.newTitle')}
      subtitle={t('actions.newSubtitle')}
      size="lg"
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
            {t('actions.add')}
          </button>
        </>
      }
    >
      <div className="space-y-4">
        <div>
          <span className="mb-1.5 block text-sm font-medium text-heading">{t('actions.kind')}</span>
          <div className="grid grid-cols-3 gap-2">
            {KINDS.map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setKind(k)}
                aria-pressed={kind === k}
                className={`rounded-lg border px-3 py-2 text-sm font-medium transition ${
                  kind === k
                    ? 'border-brand-500 bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400'
                    : 'border-themed text-body hover:text-heading'
                }`}
              >
                {t('actionKinds.' + k)}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-heading" htmlFor="action-what">
            {t('actions.what')}
          </label>
          <textarea
            id="action-what"
            rows={3}
            value={what}
            onChange={(e) => setWhat(e.target.value)}
            placeholder={t('actions.whatPlaceholder')}
            className={`${control} ${touched && invalid ? 'border-error-500' : ''}`}
          />
          {touched && invalid && <p className="mt-1 text-xs text-error-500">{t('validation.min', { count: 5 })}</p>}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-heading" htmlFor="action-owner">
              {t('actions.owner')}
            </label>
            <select
              id="action-owner"
              value={ownerId}
              onChange={(e) => setOwnerId(Number(e.target.value))}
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
            <label className="mb-1.5 block text-sm font-medium text-heading" htmlFor="action-due">
              {t('actions.due')}
            </label>
            <input
              id="action-due"
              type="date"
              value={dueAt}
              onChange={(e) => setDueAt(e.target.value)}
              className={control}
            />
          </div>
        </div>
      </div>
    </ModalBase>
  )
}

interface CompleteProps {
  action: Action | null
  onClose: () => void
  onSubmit: (evidence: string) => void
}

/** Concluir a ação exige dizer com que evidência ela fechou. */
export function CompleteActionDialog({ action, onClose, onSubmit }: CompleteProps) {
  const { t } = useTranslation()
  const [evidence, setEvidence] = useState('')
  const [touched, setTouched] = useState(false)

  useEffect(() => {
    setEvidence(action?.evidence ?? '')
    setTouched(false)
  }, [action])

  const invalid = evidence.trim().length < 5

  function submit() {
    setTouched(true)
    if (invalid) return
    onSubmit(evidence.trim())
    onClose()
  }

  return (
    <ModalBase
      open={action !== null}
      onClose={onClose}
      title={t('actions.completeTitle')}
      subtitle={action?.what}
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
            className="focus-ring rounded-lg bg-success-500 px-4 py-2 text-sm font-medium text-white hover:bg-success-600"
          >
            {t('actions.complete')}
          </button>
        </>
      }
    >
      <label className="mb-1.5 block text-sm font-medium text-heading" htmlFor="action-evidence">
        {t('actions.evidence')}
      </label>
      <textarea
        id="action-evidence"
        rows={3}
        value={evidence}
        onChange={(e) => setEvidence(e.target.value)}
        placeholder={t('actions.evidencePlaceholder')}
        className={`${control} ${touched && invalid ? 'border-error-500' : ''}`}
      />
      {touched && invalid ? (
        <p className="mt-1 text-xs text-error-500">{t('validation.min', { count: 5 })}</p>
      ) : (
        <p className="mt-1 text-xs text-muted">{t('actions.evidenceHint')}</p>
      )}
    </ModalBase>
  )
}
