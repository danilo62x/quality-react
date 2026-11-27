import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { NcOrigin, NcSeverity, NcStatus } from '@/data/types'

export type ProcessFilter = number | 'todos'
export type OriginFilter = NcOrigin | 'todos'
export type SeverityFilter = NcSeverity | 'todos'
export type StatusFilter = NcStatus | 'todos'

/** Janela de análise usada no painel e nos indicadores. */
export type PeriodKey = '3m' | '6m' | '12m'

export const PERIOD_KEYS: PeriodKey[] = ['3m', '6m', '12m']

export const PERIOD_MONTHS: Record<PeriodKey, number> = { '3m': 3, '6m': 6, '12m': 12 }

interface FiltersState {
  /** Busca por código, título ou local da NC. */
  search: string
  /** Processo selecionado — vale para a lista de NC, documentos e indicadores. */
  processId: ProcessFilter
  origin: OriginFilter
  severity: SeverityFilter
  status: StatusFilter
  period: PeriodKey

  setSearch: (value: string) => void
  setProcessId: (value: ProcessFilter) => void
  setOrigin: (value: OriginFilter) => void
  setSeverity: (value: SeverityFilter) => void
  setStatus: (value: StatusFilter) => void
  setPeriod: (value: PeriodKey) => void
  clear: () => void
  /** Quantos filtros da listagem estão ativos (o período não conta). */
  activeCount: () => number
}

const EMPTY = {
  search: '',
  processId: 'todos' as ProcessFilter,
  origin: 'todos' as OriginFilter,
  severity: 'todos' as SeverityFilter,
  status: 'todos' as StatusFilter,
}

export const useFiltersStore = create<FiltersState>()(
  persist(
    (set, get) => ({
      ...EMPTY,
      period: '12m',

      setSearch(value) {
        set({ search: value })
      },
      setProcessId(value) {
        set({ processId: value })
      },
      setOrigin(value) {
        set({ origin: value })
      },
      setSeverity(value) {
        set({ severity: value })
      },
      setStatus(value) {
        set({ status: value })
      },
      setPeriod(value) {
        set({ period: value })
      },
      clear() {
        set({ ...EMPTY })
      },
      activeCount() {
        const s = get()
        return [
          s.search !== '',
          s.processId !== 'todos',
          s.origin !== 'todos',
          s.severity !== 'todos',
          s.status !== 'todos',
        ].filter(Boolean).length
      },
    }),
    {
      name: 'qu-filters',
      partialize: (s) => ({
        processId: s.processId,
        origin: s.origin,
        severity: s.severity,
        status: s.status,
        period: s.period,
      }),
    }
  )
)
