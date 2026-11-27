import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import IconBase from '@/components/ui/IconBase'
import { effectivenessCheck } from '@/data/query'
import { formatDate } from '@/lib/format'
import type { Nc } from '@/data/types'

interface Props {
  nc: Nc
  now: Date
  onVerify: (ok: boolean, note: string) => void
  onClear: () => void
  /** Leva para a aba de ações quando o plano ainda está aberto. */
  onGoToActions: () => void
}

/**
 * Verificação de eficácia. Ela **não existe** enquanto o plano de ação não
 * fecha: em vez de um botão desabilitado sem explicação, a tela diz quantas
 * ações faltam e quantas já estão atrasadas.
 */
export default function EffectivenessPanel({ nc, now, onVerify, onClear, onGoToActions }: Props) {
  const { t, i18n } = useTranslation()
  const check = effectivenessCheck(nc, now)
  const [ok, setOk] = useState(true)
  const [note, setNote] = useState('')
  const [touched, setTouched] = useState(false)

  const invalid = note.trim().length < 10

  function submit() {
    setTouched(true)
    if (invalid) return
    onVerify(ok, note.trim())
    setNote('')
    setTouched(false)
  }

  // Já verificada: mostra o veredito e permite refazer.
  if (nc.effectiveness) {
    const good = nc.effectiveness.ok
    return (
      <div
        className={`surface-card rounded-2xl border p-5 ${
          good ? 'border-success-200 dark:border-success-500/30' : 'border-error-200 dark:border-error-500/30'
        }`}
      >
        <div className="flex items-start gap-3">
          <span
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
              good
                ? 'bg-success-50 text-success-600 dark:bg-success-500/15'
                : 'bg-error-50 text-error-500 dark:bg-error-500/15'
            }`}
          >
            <IconBase name={good ? 'shield-check' : 'alert-triangle'} size={22} />
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-semibold text-heading">
              {good ? t('effectiveness.confirmed') : t('effectiveness.failed')}
            </h3>
            <p className="mt-0.5 text-xs text-muted">
              {t('effectiveness.checkedOn', { date: formatDate(nc.effectiveness.checkedAt, i18n.language) })}
            </p>
            <p className="mt-3 text-sm text-body">{nc.effectiveness.note}</p>
            {!good && (
              <p className="mt-3 rounded-lg border border-error-200 bg-error-50/70 px-3 py-2 text-xs text-error-600 dark:border-error-500/30 dark:bg-error-500/10 dark:text-error-500">
                {t('effectiveness.failedHint')}
              </p>
            )}
            <button
              type="button"
              onClick={onClear}
              className="focus-ring mt-4 inline-flex h-9 items-center gap-1.5 rounded-lg border border-themed px-3 text-xs font-medium text-body transition hover:text-heading"
            >
              <IconBase name="refresh-cw" size={14} />
              {t('effectiveness.redo')}
            </button>
          </div>
        </div>
      </div>
    )
  }

  // Bloqueada: a tela explica o que falta em vez de esconder o motivo.
  if (!check.can) {
    return (
      <div className="surface-card rounded-2xl border border-warning-200 p-5 dark:border-warning-500/30">
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-warning-50 text-warning-600 dark:bg-warning-500/15">
            <IconBase name="lock" size={22} />
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-semibold text-heading">{t('effectiveness.blockedTitle')}</h3>
            <p className="mt-1 text-sm text-muted">
              {check.reason === 'noActions'
                ? t('effectiveness.blockedNoActions')
                : t('effectiveness.blockedOpen', { count: check.pending })}
            </p>
            {check.reason === 'openActions' && check.late > 0 && (
              <p className="mt-1 text-sm text-error-500">{t('effectiveness.blockedLate', { count: check.late })}</p>
            )}
            <button
              type="button"
              onClick={onGoToActions}
              className="focus-ring mt-4 inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand-500 px-3 text-xs font-medium text-white transition hover:bg-brand-600"
            >
              <IconBase name="arrow-right" size={14} />
              {check.reason === 'noActions' ? t('effectiveness.goPlan') : t('effectiveness.goActions')}
            </button>
          </div>
        </div>
      </div>
    )
  }

  // Liberada: plano concluído, verificação em aberto.
  return (
    <div className="surface-card rounded-2xl border border-themed p-5">
      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
          <IconBase name="shield-check" size={22} />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold text-heading">{t('effectiveness.readyTitle')}</h3>
          <p className="mt-0.5 text-xs text-muted">
            {check.ripe
              ? t('effectiveness.ripe')
              : t('effectiveness.waitUntil', { date: formatDate(check.suggestedFrom, i18n.language) })}
          </p>

          <div className="mt-4 grid grid-cols-2 gap-2 sm:max-w-sm">
            <button
              type="button"
              onClick={() => setOk(true)}
              aria-pressed={ok}
              className={`rounded-lg border px-3 py-2 text-sm font-medium transition ${
                ok
                  ? 'border-success-500 bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-500'
                  : 'border-themed text-body hover:text-heading'
              }`}
            >
              {t('effectiveness.wasEffective')}
            </button>
            <button
              type="button"
              onClick={() => setOk(false)}
              aria-pressed={!ok}
              className={`rounded-lg border px-3 py-2 text-sm font-medium transition ${
                !ok
                  ? 'border-error-500 bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500'
                  : 'border-themed text-body hover:text-heading'
              }`}
            >
              {t('effectiveness.wasNotEffective')}
            </button>
          </div>

          <label className="mt-4 mb-1.5 block text-sm font-medium text-heading" htmlFor="eff-note">
            {t('effectiveness.note')}
          </label>
          <textarea
            id="eff-note"
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={t('effectiveness.notePlaceholder')}
            className={`focus-ring w-full rounded-lg border bg-transparent px-3.5 py-2.5 text-sm text-body placeholder:text-muted ${
              touched && invalid ? 'border-error-500' : 'border-themed'
            }`}
          />
          {touched && invalid ? (
            <p className="mt-1 text-xs text-error-500">{t('validation.min', { count: 10 })}</p>
          ) : (
            <p className="mt-1 text-xs text-muted">{t('effectiveness.noteHint')}</p>
          )}

          <button
            type="button"
            onClick={submit}
            className="focus-ring mt-4 inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            <IconBase name="check" size={16} />
            {t('effectiveness.register')}
          </button>
        </div>
      </div>
    </div>
  )
}
