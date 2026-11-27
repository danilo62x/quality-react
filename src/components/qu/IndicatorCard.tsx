import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import type { ApexOptions } from 'apexcharts'
import ApexChart from '@/components/ui/ApexChart'
import IconBase from '@/components/ui/IconBase'
import { DirectionBadge, IndicatorStatePill } from './StatusPill'
import {
  formatIndicatorValue,
  formatMonthLabel,
  indicatorState,
  indicatorTrend,
  lastValue,
} from '@/data/query'
import type { Indicator, Process } from '@/data/types'

interface Props {
  indicator: Indicator
  process?: Process
  onMeasure?: (indicator: Indicator) => void
}

const STATE_COLOR = { 'na-meta': '#12b76a', atencao: '#f79009', fora: '#f04438' } as const

/**
 * Um indicador com meta. A comparação respeita `direction`: refugo e prazo de
 * tratamento melhoram **caindo**, então `>=` não serve para todo mundo. A
 * tendência sai dos últimos três meses da série.
 */
export default function IndicatorCard({ indicator, process, onMeasure }: Props) {
  const { t, i18n } = useTranslation()
  const value = lastValue(indicator)
  const state = indicatorState(indicator)
  const trend = indicatorTrend(indicator)
  const color = state ? STATE_COLOR[state] : '#465fff'

  const options = useMemo<ApexOptions>(
    () => ({
      chart: { sparkline: { enabled: false }, type: 'area' },
      colors: [color],
      xaxis: {
        categories: indicator.series.map((p) => formatMonthLabel(p.month, i18n.language)),
        labels: { style: { fontSize: '11px' } },
        axisBorder: { show: false },
        axisTicks: { show: false },
      },
      yaxis: { labels: { formatter: (v: number) => String(Math.round(v * 10) / 10) } },
      fill: { type: 'gradient', gradient: { opacityFrom: 0.35, opacityTo: 0.02 } },
      annotations: {
        yaxis: [
          {
            y: indicator.goal,
            borderColor: '#98a2b3',
            strokeDashArray: 4,
            label: {
              text: t('indicators.goalShort', { value: formatIndicatorValue(indicator.goal, indicator.unit, i18n.language) }),
              style: { background: '#667085', color: '#fff', fontSize: '10px' },
            },
          },
        ],
      },
    }),
    [indicator, color, i18n.language, t]
  )

  const trendIcon = trend.direction === 'sobe' ? 'trending-up' : trend.direction === 'desce' ? 'trending-down' : 'minus'
  const trendTone =
    trend.improving === null
      ? 'text-muted'
      : trend.improving
        ? 'text-success-600'
        : 'text-error-500'

  return (
    <article className="surface-card flex flex-col rounded-2xl border border-themed p-5 shadow-theme-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-heading">{indicator.name}</h3>
          {process && (
            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted">
              <IconBase name={process.icon} size={12} />
              {process.name}
            </p>
          )}
        </div>
        {state && <IndicatorStatePill state={state} />}
      </div>

      <div className="mt-4 flex flex-wrap items-end gap-x-6 gap-y-2">
        <div>
          <p className="text-xs text-muted">{t('indicators.current')}</p>
          <p className="text-title-sm font-bold text-heading">
            {value === null ? '—' : formatIndicatorValue(value, indicator.unit, i18n.language)}
          </p>
        </div>
        <div>
          <p className="text-xs text-muted">{t('indicators.goal')}</p>
          <p className="text-lg font-semibold text-body">
            {formatIndicatorValue(indicator.goal, indicator.unit, i18n.language)}
          </p>
        </div>
        <div className="ml-auto text-right">
          <p className="text-xs text-muted">{t('indicators.trend', { count: trend.months })}</p>
          <p className={`inline-flex items-center gap-1 text-sm font-medium ${trendTone}`}>
            <IconBase name={trendIcon} size={14} strokeWidth={2.2} />
            {trend.direction === 'estavel'
              ? t('indicators.stable')
              : formatIndicatorValue(Math.abs(trend.delta), indicator.unit, i18n.language)}
          </p>
        </div>
      </div>

      <p className="mt-2 text-xs text-muted">
        {trend.improving === null
          ? t('indicators.trendFlat')
          : trend.improving
            ? t('indicators.trendGood')
            : t('indicators.trendBad')}
      </p>

      <div className="mt-3">
        <DirectionBadge direction={indicator.direction} />
      </div>

      <div className="-mx-2 mt-2">
        <ApexChart type="area" series={[{ name: indicator.name, data: indicator.series.map((p) => p.value) }]} options={options} height={170} />
      </div>

      {onMeasure && (
        <button
          type="button"
          onClick={() => onMeasure(indicator)}
          className="focus-ring mt-auto inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-themed px-3 text-xs font-medium text-body transition hover:text-heading"
        >
          <IconBase name="plus-circle" size={14} />
          {t('indicators.measure')}
        </button>
      )}
    </article>
  )
}
