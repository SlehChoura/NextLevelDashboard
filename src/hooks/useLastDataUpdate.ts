import { usePilotageStore } from "../store/pilotageStore"
import { useReportStore } from "../store/reportStore"
import { SEED_REFERENCE_AT } from "../lib/seedData"
import { keepsLocalData, ownOrLegacy } from "../lib/seedMigration"

interface DataDateSources {
  /** Dernier import (tous onglets confondus) dans ce navigateur. */
  lastImportAt: string | null
  /** Dernier import de l'onglet pilotage lui-même. */
  valuesImportedAt?: string | null
  /** Dernière modification du pilotage faite dans l'application. */
  editedAt: string | null
  /** Dernière mise à jour du dashboard des agents (import ou correction manuelle). */
  reportUpdatedAt: string | null | undefined
}

/**
 * Date des données affichées : la plus récente entre le dernier import, la dernière correction du
 * dashboard et, si le pilotage affiché est celui de l'application, le dernier fichier de suivi
 * intégré. Un import plus ancien que ce fichier a été remplacé par ses données : il ne doit plus
 * dater l'affichage (sinon « Données au 19/11 » s'affiche avec les chiffres du dernier fichier).
 */
export function dataDate({ lastImportAt, valuesImportedAt, editedAt, reportUpdatedAt }: DataDateSources): Date | null {
  const importedAt = ownOrLegacy(valuesImportedAt, lastImportAt)
  const referenceShown = !keepsLocalData({ importedAt, editedAt })
  const candidates = [lastImportAt, reportUpdatedAt, referenceShown ? SEED_REFERENCE_AT : editedAt]
  const latest = candidates.filter((d): d is string => typeof d === "string" && d !== "").sort().at(-1)
  const date = latest ? new Date(latest) : null
  return date && !Number.isNaN(date.getTime()) ? date : null
}

export function useLastDataUpdate(): Date | null {
  const lastImportAt = usePilotageStore((s) => s.lastImportAt)
  const valuesImportedAt = usePilotageStore((s) => s.valuesImportedAt)
  const editedAt = usePilotageStore((s) => s.editedAt)
  const reportUpdatedAt = useReportStore((s) => s.report.updatedAt)
  return dataDate({ lastImportAt, valuesImportedAt, editedAt, reportUpdatedAt })
}

export function formatDataDate(date: Date | null, locale: string = "fr-FR"): string {
  return date ? date.toLocaleDateString(locale) : "—"
}
