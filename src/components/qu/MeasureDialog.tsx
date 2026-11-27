import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import ModalBase from '@/components/ui/ModalBase'
import IconBase from '@/components/ui/IconBase'
import { formatIndicatorValue, indicatorStateOf, monthKeyOf } from '@/data/query'
import type { Indicator } from '@/data/types'

interface Props {
  indicator: Indicator | null
  onClose: () => void
  onSubmit: (month: string, value: number) => void
}

const control =
  'focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body placeholder:text-muted'

/**
 * Lançar medição do mês. A prévia já mostra de que lado da meta o valor cai —
 * quem decide é o `direction` do indicador, não um `>=` fixo.
 */
export default function MeasureDialog({ indicator, onClose, onSubmit }: Props) {
  const { t, i18n } = useTranslation()
  const [month, setMonth] = useState(() => monthKeyOf(new Date().toISOString()))
  const [value, setValue] = useState('')
  const [touched, setTouched] = useState(false)

  useEffect(() => {
    setMonth(monthKeyOf(new Date().toISOString()))
    setValue(indicator ? String(indicator.series[indicator.series.length - 1]?.value ?? '') : '')
    setTouched(false)
  }, [indicator])

  const parsed = Number(value.replace(',', '.'))
  const invalid = value.trim() === '' || Number.isNaN(parsed)

  const preview =
    indicator && !invalid ? indicatorStateOf(indicator.direction, indicator.goal, parsed) : null

  function submit() {
    setTouched(true)
    if (invalid || !indicator) return
    onSubmit(month, parsed)
    onClose()
  }

  return (
    <ModalBase
      open={indicator !== null}
      onClose={onClose}
      title={t('indicators.measureTitle')}
      subtitle={indicator?.name}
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
            {t('common.save')}
          </button>
        </>
      }
    >
      {indicator && (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-heading" htmlFor="measure-month">
                {t('indicators.month')}
              </label>
              <input
                id="measure-month"
                type="month"
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                className={control}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-heading" htmlFor="measure-value">
                {t('indicators.value', { unit: indicator.unit })}
              </label>
              <input
                id="measure-value"
                type="text"
                inputMode="decimal"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className={`${control} ${touched && invalid ? 'border-error-500' : ''}`}
              />
              {touched && invalid && <p className="mt-1 text-xs text-error-500">{t('validation.number')}</p>}
            </div>
          </div>

          <div className="rounded-xl border border-themed p-4">
            <p className="text-xs text-muted">
              {t('indicators.goalWithDirection', {
                goal: formatIndicatorValue(indicator.goal, indicator.unit, i18n.language),
                direction: t('directions.' + indicator.direction),
              })}
            </p>
            {preview && (
              <p
                className={`mt-2 inline-flex items-center gap-2 text-sm font-medium ${
                  preview === 'na-meta'
                    ? 'text-success-600'
                    : preview === 'atencao'
                      ? 'text-warning-600'
                      : 'text-error-500'
                }`}
              >
                <IconBase
                  name={preview === 'na-meta' ? 'check-circle' : preview === 'atencao' ? 'clock' : 'alert-triangle'}
                  size={16}
                />
                {t('indicators.preview', { state: t('indicatorStates.' + preview) })}
              </p>
            )}
          </div>
        </div>
      )}
    </ModalBase>
  )
}
