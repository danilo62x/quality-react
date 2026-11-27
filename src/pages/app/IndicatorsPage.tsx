import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import PageHeader from '@/components/app/PageHeader'
import FilterBar, { FilterSelect } from '@/components/ui/FilterBar'
import EmptyState from '@/components/ui/EmptyState'
import IconBase from '@/components/ui/IconBase'
import KpiCard from '@/components/qu/KpiCard'
import IndicatorCard from '@/components/qu/IndicatorCard'
import MeasureDialog from '@/components/qu/MeasureDialog'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useQmsStore } from '@/stores/qms'
import { useUiStore } from '@/stores/ui'
import { useFiltersStore } from '@/stores/filters'
import {
  formatIndicatorValue,
  formatMonthLong,
  indicatorState,
  indicatorTrend,
  onTargetCount,
  processById,
} from '@/data/query'
import type { Indicator, IndicatorDirection } from '@/data/types'
import type { IndicatorState } from '@/data/query'

const STATES: IndicatorState[] = ['na-meta', 'atencao', 'fora']

export default function IndicatorsPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('indicators.pageTitle'))

  const indicators = useQmsStore((s) => s.indicators)
  const processes = useQmsStore((s) => s.processes)
  const addMeasure = useQmsStore((s) => s.addMeasure)
  const notifySuccess = useUiStore((s) => s.notifySuccess)

  const processId = useFiltersStore((s) => s.processId)
  const setProcessId = useFiltersStore((s) => s.setProcessId)

  const [state, setState] = useState<IndicatorState | 'todos'>('todos')
  const [direction, setDirection] = useState<IndicatorDirection | 'todos'>('todos')
  const [measuring, setMeasuring] = useState<Indicator | null>(null)

  const rows = useMemo(
    () =>
      indicators.filter((i) => {
        if (processId !== 'todos' && i.processId !== processId) return false
        if (state !== 'todos' && indicatorState(i) !== state) return false
        if (direction !== 'todos' && i.direction !== direction) return false
        return true
      }),
    [indicators, processId, state, direction]
  )

  const onTarget = onTargetCount(indicators)
  const worsening = indicators.filter((i) => indicatorTrend(i).improving === false).length
  const off = indicators.filter((i) => indicatorState(i) === 'fora').length
  const lastMonth = indicators[0]?.series[indicators[0].series.length - 1]?.month

  return (
    <>
      <PageHeader
        title={t('indicators.pageTitle')}
        subtitle={t('indicators.pageSubtitle')}
        crumbs={[{ label: t('brand'), href: '/app', icon: 'shield-check' }, { label: t('indicators.pageTitle') }]}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title={t('indicators.kpiOnTarget')}
          value={onTarget + '/' + indicators.length}
          icon="target"
          accent="success"
        />
        <KpiCard title={t('indicators.kpiOff')} value={off} icon="alert-triangle" accent={off > 0 ? 'error' : 'success'} />
        <KpiCard
          title={t('indicators.kpiWorsening')}
          value={worsening}
          icon="trending-down"
          accent="warning"
          hint={t('indicators.kpiWorseningHint')}
        />
        <KpiCard
          title={t('indicators.kpiMonth')}
          value={lastMonth ? formatMonthLong(lastMonth, i18n.language) : '—'}
          icon="calendar"
          accent="brand"
          hint={t('indicators.kpiMonthHint')}
        />
      </div>

      <div className="mt-6">
        <FilterBar>
          <FilterSelect
            label={t('ncs.process')}
            value={String(processId)}
            onChange={(v) => setProcessId(v === 'todos' ? 'todos' : Number(v))}
          >
            <option value="todos">{t('common.all')}</option>
            {processes.map((p) => (
              <option key={p.id} value={String(p.id)}>
                {p.name}
              </option>
            ))}
          </FilterSelect>
          <FilterSelect
            label={t('common.status')}
            value={state}
            onChange={(v) => setState(v as IndicatorState | 'todos')}
          >
            <option value="todos">{t('common.all')}</option>
            {STATES.map((s) => (
              <option key={s} value={s}>
                {t('indicatorStates.' + s)}
              </option>
            ))}
          </FilterSelect>
          <FilterSelect
            label={t('indicators.direction')}
            value={direction}
            onChange={(v) => setDirection(v as IndicatorDirection | 'todos')}
          >
            <option value="todos">{t('common.all')}</option>
            <option value="maior-melhor">{t('directions.maior-melhor')}</option>
            <option value="menor-melhor">{t('directions.menor-melhor')}</option>
          </FilterSelect>
        </FilterBar>
      </div>

      {/* A regra que separa este template de uma lista de números. */}
      <p className="mb-5 flex items-start gap-2 rounded-xl border border-dashed border-themed p-3 text-xs text-muted">
        <IconBase name="info" size={14} className="mt-0.5 shrink-0 text-brand-500" />
        {t('indicators.directionRule')}
      </p>

      {rows.length === 0 ? (
        <div className="surface-card rounded-2xl border">
          <EmptyState
            icon="target"
            title={t('indicators.emptyTitle')}
            description={t('indicators.emptyDesc')}
            action={
              <button
                type="button"
                onClick={() => {
                  setState('todos')
                  setDirection('todos')
                  setProcessId('todos')
                }}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white"
              >
                {t('common.clearFilters')}
              </button>
            }
          />
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2 2xl:grid-cols-3">
          {rows.map((indicator) => (
            <IndicatorCard
              key={indicator.id}
              indicator={indicator}
              process={processById(processes, indicator.processId)}
              onMeasure={setMeasuring}
            />
          ))}
        </div>
      )}

      <MeasureDialog
        indicator={measuring}
        onClose={() => setMeasuring(null)}
        onSubmit={(month, value) => {
          if (!measuring) return
          addMeasure(measuring.id, month, value)
          notifySuccess(
            t('indicators.measured', {
              name: measuring.name,
              value: formatIndicatorValue(value, measuring.unit, i18n.language),
            })
          )
        }}
      />
    </>
  )
}
