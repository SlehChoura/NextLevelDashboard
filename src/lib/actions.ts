import { localIsoDate } from "./cellParsing"

export type ActionStatus = "todo" | "in_progress" | "done"

export interface ActionItem {
  id: string
  title: string
  owner: string
  /** Identifiant d'un objectif du pilotage (voir lib/pilotage.ts), ou "" si non lié. */
  objectiveId: string
  status: ActionStatus
  /** Date d'échéance au format YYYY-MM-DD, ou "" si non renseignée. */
  dueDate: string
  /** Action de fond, suivie en continu : pas de date de fin (`dueDate` vide), donc jamais en retard. */
  recurring?: boolean
}

export const ACTION_STATUS_LABELS: Record<ActionStatus, string> = {
  todo: "À faire",
  in_progress: "En cours",
  done: "Terminée",
}

/**
 * Date du jour au format YYYY-MM-DD (même format que les échéances), dans le fuseau de
 * l'utilisateur : à 00:30 à Paris, on est déjà le lendemain (en UTC, encore la veille).
 */
export function todayIso(): string {
  return localIsoDate()
}

/** Une action non terminée dont l'échéance est passée. */
export function isLate(action: ActionItem, today = todayIso()): boolean {
  return action.status !== "done" && !action.recurring && action.dueDate !== "" && action.dueDate < today
}

/** Actions non terminées, triées par échéance (sans échéance puis suivis réguliers en dernier). */
export function openActionsByDueDate(actions: ActionItem[]): ActionItem[] {
  return actions
    .filter((a) => a.status !== "done")
    .sort((a, b) => dueKey(a).localeCompare(dueKey(b)))
}

/** Clé de tri par échéance : les dates d'abord, puis les actions sans date, puis les suivis réguliers. */
export function dueKey(action: ActionItem): string {
  return action.recurring ? "9999-2" : action.dueDate || "9999-1"
}
