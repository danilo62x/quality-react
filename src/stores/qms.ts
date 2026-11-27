import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import {
  AUDITS,
  CERTIFICATIONS,
  CONTROLLED_DOCS,
  INDICATORS,
  NCS,
  ORGANIZATION,
  PEOPLE,
  PROCESSES,
  ROLES,
  STANDARDS,
  TRAININGS,
  quImage,
} from '@/data/mock'
import {
  bumpVersion,
  deriveNcStatus,
  monthKeyOf,
  openActions,
  slugify,
} from '@/data/query'
import type {
  Action,
  ActionKind,
  Audit,
  AuditResult,
  Certification,
  ControlledDoc,
  Indicator,
  Nc,
  NcOrigin,
  NcSeverity,
  Organization,
  Person,
  Process,
  Role,
  Standard,
  Training,
} from '@/data/types'

const nextId = (rows: { id: number }[]) => (rows.length ? Math.max(...rows.map((r) => r.id)) + 1 : 1)

/**
 * Resultado de uma ação que pode ser recusada, com o motivo junto: a tela
 * precisa dizer *o que falta*, não só que não deu.
 */
export type QmsResult =
  | { ok: true }
  | { ok: false; reason: 'notFound' }
  | { ok: false; reason: 'noActions' }
  | { ok: false; reason: 'openActions'; pending: number }
  | { ok: false; reason: 'pendingItems'; pending: number }
  | { ok: false; reason: 'obsolete' }

/** O que mudou no mundo quando um item do checklist trocou de resultado. */
export interface AuditItemChange {
  /** NC aberta pelo item marcado como não conforme. */
  createdNcId: number | null
  /** NC descartada porque o item deixou de ser não conforme e nada foi tratado. */
  removedNcId: number | null
  /** NC que já tinha tratativa: fica no sistema, só perde o vínculo. */
  keptNcId: number | null
}

export interface NewNcInput {
  title: string
  description: string
  processId: number
  origin: NcOrigin
  severity: NcSeverity
  location: string
  evidence: string
  openedById: number | null
  anonymous: boolean
  /** Prazo de tratamento em dias a partir de hoje. */
  dueInDays?: number
}

export interface NewActionInput {
  kind: ActionKind
  what: string
  ownerId: number
  dueAt: string
}

export interface NewDocInput {
  code: string
  title: string
  processId: number
  reviewEveryMonths: number
  summary: string
  approverId: number
}

export interface NewAuditInput {
  standard: string
  scope: string
  processIds: number[]
  auditorId: number
  plannedFor: string
  /** Requisitos escolhidos da norma — o checklist nasce todo pendente. */
  questions: { requirement: string; question: string }[]
}

export interface NewProcessInput {
  name: string
  ownerId: number
  color: string
  icon: string
  description: string
}

function isoNow(): string {
  return new Date().toISOString()
}

function inDays(days: number): string {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return d.toISOString()
}

/** O status da NC nunca é escrito à mão: sai sempre da derivação. */
function refresh(nc: Nc): Nc {
  return { ...nc, status: deriveNcStatus(nc) }
}

function ncCode(list: Nc[]): string {
  const year = new Date().getFullYear()
  const seq = list.filter((n) => n.code.includes(String(year))).length + 1
  return 'NC-' + year + '-' + String(seq).padStart(3, '0')
}

/** A NC gerada por auditoria só pode ser descartada enquanto ninguém a tratou. */
function isUntouched(nc: Nc): boolean {
  return (
    nc.actions.length === 0 &&
    nc.effectiveness === null &&
    nc.causeCategory === null &&
    nc.whys.every((w) => w.trim() === '')
  )
}

interface QmsState {
  processes: Process[]
  people: Person[]
  roles: Role[]
  ncs: Nc[]
  audits: Audit[]
  docs: ControlledDoc[]
  indicators: Indicator[]
  trainings: Training[]
  standards: Standard[]
  certifications: Certification[]
  organization: Organization

  // Não conformidades
  openNc: (data: NewNcInput) => Nc
  updateNc: (id: number, patch: Partial<Nc>) => void
  removeNc: (id: number) => void
  /** Grava um porquê; apagar um deles limpa os seguintes (a cadeia se rompe). */
  setWhy: (ncId: number, index: number, text: string) => void
  setCauseCategory: (ncId: number, category: Nc['causeCategory']) => void
  addAction: (ncId: number, data: NewActionInput) => Action | null
  updateAction: (ncId: number, actionId: number, patch: Partial<Action>) => void
  completeAction: (ncId: number, actionId: number, evidence: string) => void
  reopenAction: (ncId: number, actionId: number) => void
  removeAction: (ncId: number, actionId: number) => void
  /** Só passa com o plano de ação inteiro concluído. */
  verifyEffectiveness: (ncId: number, ok: boolean, note: string) => QmsResult
  clearEffectiveness: (ncId: number) => void

  // Auditorias
  addAudit: (data: NewAuditInput) => Audit
  setAuditItemResult: (auditId: number, itemId: number, result: AuditResult, note: string) => AuditItemChange
  completeAudit: (auditId: number) => QmsResult
  reopenAudit: (auditId: number) => void
  removeAudit: (id: number) => void

  // Documentos controlados
  addDoc: (data: NewDocInput) => ControlledDoc
  submitDoc: (id: number) => void
  /** Aprovar publica a versão seguinte e joga a anterior para o histórico. */
  approveDoc: (id: number, approverId: number) => QmsResult
  reviewDoc: (id: number) => void
  obsoleteDoc: (id: number) => void
  removeDoc: (id: number) => void

  // Indicadores
  addMeasure: (indicatorId: number, month: string, value: number) => void
  updateIndicator: (id: number, patch: Partial<Indicator>) => void

  // Treinamentos e pessoas
  registerTraining: (personId: number, trainingId: number, doneAt: string) => void
  addTraining: (data: Omit<Training, 'id'>) => Training
  updateTraining: (id: number, patch: Partial<Training>) => void
  removeTraining: (id: number) => void
  updatePerson: (id: number, patch: Partial<Person>) => void

  // Configurações
  addProcess: (data: NewProcessInput) => Process
  updateProcess: (id: number, patch: Partial<Process>) => void
  removeProcess: (id: number) => void
  updateOrganization: (patch: Partial<Organization>) => void
  reset: () => void
}

const seed = () => ({
  processes: PROCESSES.map((p) => ({ ...p })),
  people: PEOPLE.map((p) => ({ ...p, trainings: p.trainings.map((t) => ({ ...t })) })),
  roles: ROLES.map((r) => ({ ...r })),
  ncs: NCS.map((n) => ({ ...n, whys: [...n.whys], actions: n.actions.map((a) => ({ ...a })) })),
  audits: AUDITS.map((a) => ({ ...a, processIds: [...a.processIds], items: a.items.map((i) => ({ ...i })) })),
  docs: CONTROLLED_DOCS.map((d) => ({ ...d, history: d.history.map((h) => ({ ...h })) })),
  indicators: INDICATORS.map((i) => ({ ...i, series: i.series.map((s) => ({ ...s })) })),
  trainings: TRAININGS.map((t) => ({ ...t, roleIds: [...t.roleIds] })),
  standards: STANDARDS.map((s) => ({ ...s, clauses: s.clauses.map((c) => ({ ...c })) })),
  certifications: CERTIFICATIONS.map((c) => ({ ...c, history: c.history.map((h) => ({ ...h })) })),
  organization: { ...ORGANIZATION },
})

export const useQmsStore = create<QmsState>()(
  persist(
    (set, get) => ({
      ...seed(),

      // ---- Não conformidades ----
      openNc(data) {
        const ncs = get().ncs
        const nc = refresh({
          id: nextId(ncs),
          code: ncCode(ncs),
          title: data.title,
          description: data.description,
          processId: data.processId,
          origin: data.origin,
          severity: data.severity,
          status: 'aberta',
          openedAt: isoNow(),
          dueAt: inDays(data.dueInDays ?? 30),
          openedById: data.anonymous ? null : data.openedById,
          anonymous: data.anonymous,
          location: data.location,
          evidence: data.evidence,
          whys: ['', '', '', '', ''],
          causeCategory: null,
          actions: [],
          effectiveness: null,
          auditId: null,
        })
        set({ ncs: [nc, ...ncs] })
        return nc
      },
      updateNc(id, patch) {
        set({ ncs: get().ncs.map((n) => (n.id === id ? refresh({ ...n, ...patch }) : n)) })
      },
      removeNc(id) {
        set({
          ncs: get().ncs.filter((n) => n.id !== id),
          // O item do checklist que gerou a NC perde o vínculo junto.
          audits: get().audits.map((a) => ({
            ...a,
            items: a.items.map((i) => (i.ncId === id ? { ...i, ncId: null } : i)),
          })),
        })
      },
      setWhy(ncId, index, text) {
        set({
          ncs: get().ncs.map((n) => {
            if (n.id !== ncId) return n
            const whys = [...n.whys]
            whys[index] = text
            // Apagar um porquê derruba os de baixo: a cadeia de causa se rompe.
            if (text.trim() === '') {
              for (let i = index + 1; i < whys.length; i++) whys[i] = ''
            }
            return refresh({ ...n, whys })
          }),
        })
      },
      setCauseCategory(ncId, category) {
        set({ ncs: get().ncs.map((n) => (n.id === ncId ? refresh({ ...n, causeCategory: category }) : n)) })
      },
      addAction(ncId, data) {
        const nc = get().ncs.find((n) => n.id === ncId)
        if (!nc) return null
        const action: Action = {
          id: nextId(get().ncs.flatMap((n) => n.actions)),
          kind: data.kind,
          what: data.what,
          ownerId: data.ownerId,
          dueAt: data.dueAt,
          doneAt: null,
          evidence: '',
        }
        set({
          ncs: get().ncs.map((n) => (n.id === ncId ? refresh({ ...n, actions: [...n.actions, action] }) : n)),
        })
        return action
      },
      updateAction(ncId, actionId, patch) {
        set({
          ncs: get().ncs.map((n) =>
            n.id === ncId
              ? refresh({ ...n, actions: n.actions.map((a) => (a.id === actionId ? { ...a, ...patch } : a)) })
              : n
          ),
        })
      },
      completeAction(ncId, actionId, evidence) {
        set({
          ncs: get().ncs.map((n) =>
            n.id === ncId
              ? refresh({
                  ...n,
                  actions: n.actions.map((a) =>
                    a.id === actionId ? { ...a, doneAt: a.doneAt ?? isoNow(), evidence } : a
                  ),
                })
              : n
          ),
        })
      },
      reopenAction(ncId, actionId) {
        set({
          ncs: get().ncs.map((n) =>
            n.id === ncId
              ? refresh({
                  ...n,
                  actions: n.actions.map((a) => (a.id === actionId ? { ...a, doneAt: null } : a)),
                  // Reabrir uma ação invalida a verificação que existia.
                  effectiveness: null,
                })
              : n
          ),
        })
      },
      removeAction(ncId, actionId) {
        set({
          ncs: get().ncs.map((n) =>
            n.id === ncId ? refresh({ ...n, actions: n.actions.filter((a) => a.id !== actionId) }) : n
          ),
        })
      },
      /**
       * A eficácia só pode ser verificada depois que todas as ações fecharam —
       * é a regra que impede encerrar NC com plano pela metade.
       */
      verifyEffectiveness(ncId, ok, note) {
        const nc = get().ncs.find((n) => n.id === ncId)
        if (!nc) return { ok: false, reason: 'notFound' }
        if (nc.actions.length === 0) return { ok: false, reason: 'noActions' }
        const pending = openActions(nc)
        if (pending.length > 0) return { ok: false, reason: 'openActions', pending: pending.length }
        set({
          ncs: get().ncs.map((n) =>
            n.id === ncId ? refresh({ ...n, effectiveness: { checkedAt: isoNow(), ok, note } }) : n
          ),
        })
        return { ok: true }
      },
      clearEffectiveness(ncId) {
        set({ ncs: get().ncs.map((n) => (n.id === ncId ? refresh({ ...n, effectiveness: null }) : n)) })
      },

      // ---- Auditorias ----
      addAudit(data) {
        const audits = get().audits
        const year = new Date().getFullYear()
        const seq = audits.filter((a) => a.code.includes(String(year))).length + 1
        let itemId = nextId(audits.flatMap((a) => a.items)) - 1
        const audit: Audit = {
          id: nextId(audits),
          code: 'AI-' + year + '-' + String(seq).padStart(2, '0'),
          standard: data.standard,
          scope: data.scope,
          processIds: [...data.processIds],
          auditorId: data.auditorId,
          plannedFor: data.plannedFor,
          doneAt: null,
          items: data.questions.map((q) => ({
            id: ++itemId,
            requirement: q.requirement,
            question: q.question,
            result: 'pendente',
            note: '',
            ncId: null,
          })),
        }
        set({ audits: [audit, ...audits] })
        return audit
      },
      /**
       * Item marcado como **não conforme abre uma NC vinculada**, e a NC guarda
       * o caminho de volta em `auditId`. Ao sair de não conforme, a NC gerada
       * some se ninguém a tratou; se já tem causa ou ação, ela permanece e só
       * o vínculo é desfeito.
       */
      setAuditItemResult(auditId, itemId, result, note) {
        const change: AuditItemChange = { createdNcId: null, removedNcId: null, keptNcId: null }
        const audit = get().audits.find((a) => a.id === auditId)
        const item = audit?.items.find((i) => i.id === itemId)
        if (!audit || !item) return change

        let ncs = get().ncs
        let linkedNcId = item.ncId

        if (result === 'nao-conforme' && item.ncId === null) {
          const processId = audit.processIds[0] ?? 1
          const nc = refresh({
            id: nextId(ncs),
            code: ncCode(ncs),
            title: item.question.replace(/\?$/, ''),
            description:
              note.trim() ||
              'Achado registrado na auditoria ' + audit.code + ', requisito ' + item.requirement + '.',
            processId,
            origin: 'auditoria' as NcOrigin,
            severity: 'media' as NcSeverity,
            status: 'aberta' as Nc['status'],
            openedAt: isoNow(),
            dueAt: inDays(30),
            openedById: audit.auditorId,
            anonymous: false,
            location: audit.code + ' — requisito ' + item.requirement,
            evidence: note,
            whys: ['', '', '', '', ''],
            causeCategory: null,
            actions: [],
            effectiveness: null,
            auditId: audit.id,
          })
          ncs = [nc, ...ncs]
          linkedNcId = nc.id
          change.createdNcId = nc.id
        } else if (result !== 'nao-conforme' && item.ncId !== null) {
          const linked = ncs.find((n) => n.id === item.ncId)
          if (linked && isUntouched(linked)) {
            ncs = ncs.filter((n) => n.id !== linked.id)
            change.removedNcId = linked.id
          } else if (linked) {
            ncs = ncs.map((n) => (n.id === linked.id ? refresh({ ...n, auditId: null }) : n))
            change.keptNcId = linked.id
          }
          linkedNcId = null
        }

        set({
          ncs,
          audits: get().audits.map((a) =>
            a.id === auditId
              ? {
                  ...a,
                  items: a.items.map((i) => (i.id === itemId ? { ...i, result, note, ncId: linkedNcId } : i)),
                }
              : a
          ),
        })
        return change
      },
      /** A auditoria só encerra com o checklist inteiro respondido. */
      completeAudit(auditId) {
        const audit = get().audits.find((a) => a.id === auditId)
        if (!audit) return { ok: false, reason: 'notFound' }
        const pending = audit.items.filter((i) => i.result === 'pendente').length
        if (pending > 0) return { ok: false, reason: 'pendingItems', pending }
        set({ audits: get().audits.map((a) => (a.id === auditId ? { ...a, doneAt: isoNow() } : a)) })
        return { ok: true }
      },
      reopenAudit(auditId) {
        set({ audits: get().audits.map((a) => (a.id === auditId ? { ...a, doneAt: null } : a)) })
      },
      removeAudit(id) {
        set({
          audits: get().audits.filter((a) => a.id !== id),
          ncs: get().ncs.map((n) => (n.auditId === id ? refresh({ ...n, auditId: null }) : n)),
        })
      },

      // ---- Documentos controlados ----
      addDoc(data) {
        const doc: ControlledDoc = {
          id: nextId(get().docs),
          code: data.code.toUpperCase(),
          title: data.title,
          processId: data.processId,
          version: '0.1',
          status: 'rascunho',
          approvedAt: null,
          approverId: data.approverId,
          reviewEveryMonths: data.reviewEveryMonths,
          lastReviewAt: isoNow(),
          summary: data.summary,
          history: [],
        }
        set({ docs: [doc, ...get().docs] })
        return doc
      },
      submitDoc(id) {
        set({ docs: get().docs.map((d) => (d.id === id ? { ...d, status: 'em-aprovacao' } : d)) })
      },
      /**
       * Aprovar publica a versão seguinte: a anterior sai de circulação e vai
       * para o histórico marcada como substituída. Nada some.
       */
      approveDoc(id, approverId) {
        const doc = get().docs.find((d) => d.id === id)
        if (!doc) return { ok: false, reason: 'notFound' }
        if (doc.status === 'obsoleto') return { ok: false, reason: 'obsolete' }
        const version = bumpVersion(doc.version)
        const now = isoNow()
        set({
          docs: get().docs.map((d) =>
            d.id === id
              ? {
                  ...d,
                  version,
                  status: 'vigente',
                  approvedAt: now,
                  approverId,
                  lastReviewAt: now,
                  history: [
                    {
                      version: d.version,
                      at: d.approvedAt ?? d.lastReviewAt,
                      note: 'Obsoleta — substituída pela versão ' + version + '.',
                    },
                    ...d.history,
                  ],
                }
              : d
          ),
        })
        return { ok: true }
      },
      /** Revisão periódica sem alteração: reinicia a contagem, mantém a versão. */
      reviewDoc(id) {
        set({ docs: get().docs.map((d) => (d.id === id ? { ...d, lastReviewAt: isoNow() } : d)) })
      },
      obsoleteDoc(id) {
        set({ docs: get().docs.map((d) => (d.id === id ? { ...d, status: 'obsoleto' } : d)) })
      },
      removeDoc(id) {
        set({ docs: get().docs.filter((d) => d.id !== id) })
      },

      // ---- Indicadores ----
      /** Lançar medição: o mês repetido substitui, e a série guarda 12 meses. */
      addMeasure(indicatorId, month, value) {
        set({
          indicators: get().indicators.map((i) => {
            if (i.id !== indicatorId) return i
            const rest = i.series.filter((p) => p.month !== month)
            const series = [...rest, { month, value }].sort((a, b) => a.month.localeCompare(b.month)).slice(-12)
            return { ...i, series }
          }),
        })
      },
      updateIndicator(id, patch) {
        set({ indicators: get().indicators.map((i) => (i.id === id ? { ...i, ...patch } : i)) })
      },

      // ---- Treinamentos e pessoas ----
      registerTraining(personId, trainingId, doneAt) {
        set({
          people: get().people.map((p) => {
            if (p.id !== personId) return p
            const rest = p.trainings.filter((t) => t.trainingId !== trainingId)
            return { ...p, trainings: [...rest, { trainingId, doneAt }] }
          }),
        })
      },
      addTraining(data) {
        const training: Training = { id: nextId(get().trainings), ...data, roleIds: [...data.roleIds] }
        set({ trainings: [...get().trainings, training] })
        return training
      },
      updateTraining(id, patch) {
        set({ trainings: get().trainings.map((t) => (t.id === id ? { ...t, ...patch } : t)) })
      },
      removeTraining(id) {
        set({
          trainings: get().trainings.filter((t) => t.id !== id),
          people: get().people.map((p) => ({ ...p, trainings: p.trainings.filter((t) => t.trainingId !== id) })),
        })
      },
      updatePerson(id, patch) {
        set({ people: get().people.map((p) => (p.id === id ? { ...p, ...patch } : p)) })
      },

      // ---- Configurações ----
      addProcess(data) {
        const id = nextId(get().processes)
        const process: Process = {
          id,
          slug: slugify(data.name) || 'processo-' + id,
          name: data.name,
          ownerId: data.ownerId,
          color: data.color,
          icon: data.icon,
          description: data.description,
        }
        set({ processes: [...get().processes, process] })
        return process
      },
      updateProcess(id, patch) {
        set({ processes: get().processes.map((p) => (p.id === id ? { ...p, ...patch } : p)) })
      },
      removeProcess(id) {
        set({ processes: get().processes.filter((p) => p.id !== id) })
      },
      updateOrganization(patch) {
        set({ organization: { ...get().organization, ...patch } })
      },
      reset() {
        set({ ...seed() })
      },
    }),
    { name: 'qu-data', version: 1 }
  )
)

export { monthKeyOf, quImage }
