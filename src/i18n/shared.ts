import type { Lang } from "./index"
import type { ActionItem, ActionStatus } from "../lib/actions"
import type { PilotageCategory, PilotageObjective, PilotageOwner, VisiblePilotageStatus } from "../lib/pilotage"
import { ACTION_STATUS_LABELS } from "../lib/actions"
import { CATEGORY_LABELS, OWNER_LABELS, VISIBLE_STATUS_LABELS } from "../lib/pilotage"

/** Objectifs du pilotage en anglais (le libellé français reste la clé du fichier de suivi). */
const OBJECTIVES_EN: Record<string, { label: string; description: string; unit: string; event?: string }> = {
  cyber_academy_ia: {
    label: "Cyber Academy including AI content",
    description: "Bring dedicated AI content into the existing Cyber Academy modules.",
    unit: "Cyber Academy",
    event: "AI is on the syllabus",
  },
  bt_academy_transformees: {
    label: "BT Academies transformed by AI",
    description: "Evolve the existing Business Trainings to include AI practices.",
    unit: "BT Academies",
  },
  consultants_vibe_coding: {
    label: "Consultants trained in vibe coding",
    description: "Build the teams' autonomy in the fast-tracked design of AI solutions.",
    unit: "consultants",
  },
  certifications_claude: {
    label: "Claude certifications obtained",
    description: "Validate individual skills on Claude tools.",
    unit: "certifications",
  },
  agents_disponibles: {
    label: "Available agents",
    description: "Widen the catalogue of agents made available to the teams.",
    unit: "agents",
  },
  agents_industrialises: {
    label: "Industrialised agents",
    description: "Take priority agents from prototype to robust, secure operation.",
    unit: "agents",
  },
  missions_avec_agents: {
    label: "Engagements using AI agents",
    description: "Show the operational adoption of AI agents in ongoing engagements.",
    unit: "engagements",
  },
  licences_claude: {
    label: "Claude Code licences assigned to the AI4CYB Makers community",
    description: "Equip the AI4CYB Makers community with Claude Code licences to build agents.",
    unit: "licences",
  },
  disponibilite_cicd: {
    label: "CI/CD pipeline availability",
    description: "Provide an available and reliable CI/CD pipeline for development teams.",
    unit: "%",
  },
  description_cicd: {
    label: "CI/CD pipeline documentation and user guide",
    description: "Document the CI/CD pipeline and how to use it, to ease its adoption by the teams.",
    unit: "%",
  },
  guidelines_cicd: {
    label: "Centralised secure vibe coding guidelines",
    description: "Gather the security best practices for vibe coding in a single place.",
    unit: "%",
  },
  publication_ai_showcase: {
    label: "AI4CYB agents published on AI Showcase",
    description: "Give AI4CYB agents visibility by publishing them on the AI Showcase site.",
    unit: "agents",
  },
  demo_ai_showcase: {
    label: "AI4CYB agents with a demo mode",
    description: "Make it possible to demo every AI4CYB agent, without client data.",
    unit: "agents",
  },
}

export function objectiveText(o: PilotageObjective, lang: Lang): { label: string; description: string; unit: string; event?: string } {
  const en = lang === "en" ? OBJECTIVES_EN[o.id] : undefined
  return en ?? { label: o.label, description: o.description, unit: o.unit, event: o.event }
}

const CATEGORY_EN: Record<PilotageCategory, string> = {
  competences: "Skills",
  agents: "AI agents",
  plateforme: "Platform",
  notoriete: "Visibility",
}
const OWNER_EN: Record<PilotageOwner, string> = {
  academy: "Academy",
  plateforme: "Platform team",
  missions: "Engagement managers",
  finops: "FinOps",
  communication: "Communication",
}
const VISIBLE_STATUS_EN: Record<VisiblePilotageStatus, string> = {
  unlocked: "Achievement unlocked",
  accelerate: "To accelerate",
}
const ACTION_STATUS_EN: Record<ActionStatus, string> = {
  todo: "To do",
  in_progress: "In progress",
  done: "Done",
}

export const categoryLabel = (c: PilotageCategory, lang: Lang) => (lang === "en" ? CATEGORY_EN[c] : CATEGORY_LABELS[c])
export const ownerLabel = (o: PilotageOwner, lang: Lang) => (lang === "en" ? OWNER_EN[o] : OWNER_LABELS[o])
export const visibleStatusLabel = (s: VisiblePilotageStatus, lang: Lang) => (lang === "en" ? VISIBLE_STATUS_EN[s] : VISIBLE_STATUS_LABELS[s])
export const actionStatusLabel = (s: ActionStatus, lang: Lang) => (lang === "en" ? ACTION_STATUS_EN[s] : ACTION_STATUS_LABELS[s])

/** Échéance d'une action : « Suivi régulier » pour une action de fond, « — » si aucune date n'est donnée. */
export function actionDueLabel(action: ActionItem, lang: Lang, date: (iso: string) => string): string {
  if (action.recurring) return lang === "en" ? "Ongoing" : "Suivi régulier"
  return action.dueDate ? date(action.dueDate) : "—"
}
