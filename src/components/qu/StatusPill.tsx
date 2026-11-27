import { useTranslation } from 'react-i18next'
import Badge from '@/components/ui/Badge'
import IconBase from '@/components/ui/IconBase'
import type { AuditState, DocReviewState, IndicatorState, TrainingState } from '@/data/query'
import type {
  ActionKind,
  AuditResult,
  CauseCategory,
  DocStatus,
  IndicatorDirection,
  NcOrigin,
  NcSeverity,
  NcStatus,
} from '@/data/types'

type Color = 'brand' | 'success' | 'warning' | 'error' | 'gray'

// ---- Não conformidade ----------------------------------------------------

const NC_STATUS_COLOR: Record<NcStatus, Color> = {
  aberta: 'error',
  'em-analise': 'warning',
  'em-acao': 'brand',
  'aguardando-eficacia': 'gray',
  encerrada: 'success',
}

export const NC_STATUS_ICON: Record<NcStatus, string> = {
  aberta: 'alert-circle',
  'em-analise': 'fishbone',
  'em-acao': 'clipboard-list',
  'aguardando-eficacia': 'clock',
  encerrada: 'check-circle',
}

export function NcStatusPill({ status }: { status: NcStatus }) {
  const { t } = useTranslation()
  return (
    <Badge color={NC_STATUS_COLOR[status]} icon={NC_STATUS_ICON[status]}>
      {t('ncStatuses.' + status)}
    </Badge>
  )
}

const SEVERITY_COLOR: Record<NcSeverity, Color> = {
  baixa: 'gray',
  media: 'brand',
  alta: 'warning',
  critica: 'error',
}

export function SeverityPill({ severity }: { severity: NcSeverity }) {
  const { t } = useTranslation()
  return (
    <Badge color={SEVERITY_COLOR[severity]} dot>
      {t('severities.' + severity)}
    </Badge>
  )
}

export const ORIGIN_ICON: Record<NcOrigin, string> = {
  auditoria: 'clipboard-check',
  cliente: 'user',
  processo: 'factory',
  fornecedor: 'truck',
  publico: 'globe',
}

export function OriginBadge({ origin }: { origin: NcOrigin }) {
  const { t } = useTranslation()
  return (
    <Badge color="gray" icon={ORIGIN_ICON[origin]}>
      {t('origins.' + origin)}
    </Badge>
  )
}

const ACTION_KIND_COLOR: Record<ActionKind, Color> = {
  contencao: 'error',
  corretiva: 'brand',
  preventiva: 'success',
}

export function ActionKindBadge({ kind }: { kind: ActionKind }) {
  const { t } = useTranslation()
  return (
    <Badge color={ACTION_KIND_COLOR[kind]} variant="soft">
      {t('actionKinds.' + kind)}
    </Badge>
  )
}

export const CAUSE_ICON: Record<CauseCategory, string> = {
  metodo: 'list',
  maquina: 'wrench',
  'mao-de-obra': 'users',
  material: 'package',
  medida: 'target',
  'meio-ambiente': 'globe',
}

export function CauseBadge({ category }: { category: CauseCategory }) {
  const { t } = useTranslation()
  return (
    <Badge color="brand" icon={CAUSE_ICON[category]}>
      {t('causes.' + category)}
    </Badge>
  )
}

/** Ação atrasada: o número de dias faz parte do aviso. */
export function LateBadge({ days }: { days: number }) {
  const { t } = useTranslation()
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-error-50 px-2.5 py-1 text-xs font-medium text-error-600 dark:bg-error-500/15 dark:text-error-500">
      <IconBase name="alert-triangle" size={12} strokeWidth={2.2} />
      {t('actions.lateBy', { count: days })}
    </span>
  )
}

// ---- Documentos ----------------------------------------------------------

const DOC_STATUS_COLOR: Record<DocStatus, Color> = {
  rascunho: 'gray',
  'em-aprovacao': 'warning',
  vigente: 'success',
  obsoleto: 'error',
}

const DOC_STATUS_ICON: Record<DocStatus, string> = {
  rascunho: 'edit',
  'em-aprovacao': 'clock',
  vigente: 'file-check',
  obsoleto: 'archive',
}

export function DocStatusPill({ status }: { status: DocStatus }) {
  const { t } = useTranslation()
  return (
    <Badge color={DOC_STATUS_COLOR[status]} icon={DOC_STATUS_ICON[status]}>
      {t('docStatuses.' + status)}
    </Badge>
  )
}

const REVIEW_COLOR: Record<DocReviewState, Color> = {
  'em-dia': 'success',
  'a-vencer': 'warning',
  vencido: 'error',
  na: 'gray',
}

export function ReviewStatePill({ state }: { state: DocReviewState }) {
  const { t } = useTranslation()
  if (state === 'na') return <span className="text-xs text-muted">—</span>
  return (
    <Badge color={REVIEW_COLOR[state]} dot>
      {t('reviewStates.' + state)}
    </Badge>
  )
}

// ---- Auditoria -----------------------------------------------------------

const RESULT_COLOR: Record<AuditResult, Color> = {
  pendente: 'gray',
  conforme: 'success',
  'nao-conforme': 'error',
  observacao: 'warning',
  na: 'gray',
}

export const RESULT_ICON: Record<AuditResult, string> = {
  pendente: 'clock',
  conforme: 'check',
  'nao-conforme': 'x-circle',
  observacao: 'eye',
  na: 'minus',
}

export function ResultPill({ result }: { result: AuditResult }) {
  const { t } = useTranslation()
  return (
    <Badge color={RESULT_COLOR[result]} icon={RESULT_ICON[result]}>
      {t('auditResults.' + result)}
    </Badge>
  )
}

const AUDIT_STATE_COLOR: Record<AuditState, Color> = {
  planejada: 'gray',
  atrasada: 'error',
  'em-andamento': 'brand',
  realizada: 'success',
}

export function AuditStatePill({ state }: { state: AuditState }) {
  const { t } = useTranslation()
  return (
    <Badge color={AUDIT_STATE_COLOR[state]} dot>
      {t('auditStates.' + state)}
    </Badge>
  )
}

// ---- Indicadores ---------------------------------------------------------

const INDICATOR_COLOR: Record<IndicatorState, Color> = {
  'na-meta': 'success',
  atencao: 'warning',
  fora: 'error',
}

export function IndicatorStatePill({ state }: { state: IndicatorState }) {
  const { t } = useTranslation()
  return (
    <Badge color={INDICATOR_COLOR[state]} dot>
      {t('indicatorStates.' + state)}
    </Badge>
  )
}

/** Deixa explícito de que lado da meta o indicador está bem. */
export function DirectionBadge({ direction }: { direction: IndicatorDirection }) {
  const { t } = useTranslation()
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700 dark:bg-gray-800 dark:text-gray-300">
      <IconBase name={direction === 'maior-melhor' ? 'trending-up' : 'trending-down'} size={12} strokeWidth={2.2} />
      {t('directions.' + direction)}
    </span>
  )
}

// ---- Treinamentos --------------------------------------------------------

const TRAINING_COLOR: Record<TrainingState, Color> = {
  'em-dia': 'success',
  'a-vencer': 'warning',
  vencido: 'error',
  pendente: 'gray',
}

export const TRAINING_ICON: Record<TrainingState, string> = {
  'em-dia': 'check-circle',
  'a-vencer': 'clock',
  vencido: 'alert-triangle',
  pendente: 'minus',
}

export function TrainingStatePill({ state }: { state: TrainingState }) {
  const { t } = useTranslation()
  return (
    <Badge color={TRAINING_COLOR[state]} icon={TRAINING_ICON[state]}>
      {t('trainingStates.' + state)}
    </Badge>
  )
}

/** Quadradinho da matriz cargo × treinamento. */
export const TRAINING_CELL_CLASS: Record<TrainingState, string> = {
  'em-dia': 'bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-500',
  'a-vencer': 'bg-warning-50 text-warning-700 dark:bg-warning-500/15 dark:text-warning-500',
  vencido: 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500',
  pendente: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300',
}
