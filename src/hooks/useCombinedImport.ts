import { useState } from "react"
import { usePilotageStore } from "../store/pilotageStore"
import { useActionsStore } from "../store/actionsStore"
import { useReportStore } from "../store/reportStore"
import { useHistoryStore } from "../store/historyStore"
import { parseCombinedFile } from "../lib/combinedImport"
import { makeSnapshot } from "../lib/history"
import { todayIso } from "../lib/actions"
import { currentLang, makeI18n } from "../i18n"

/** Au-delà, le fichier n'est pas un fichier de suivi (quelques dizaines de Ko) : refusé sans être lu. */
export const MAX_IMPORT_BYTES = 5 * 1024 * 1024

/** Libellé anglais accordé (1 seul au singulier). */
const en = (count: number, singular: string, pluralForm: string) => (Math.abs(count) === 1 ? singular : pluralForm)

/**
 * Applique un import du fichier combiné (pilotage + actions + dashboard) aux stores concernés.
 * Seul point d'entrée de mise à jour des données (encart « Mettre à jour les données »).
 */
export function useCombinedImport() {
  const applyPilotageImport = usePilotageStore((s) => s.applyImport)
  const setLastImportAt = usePilotageStore((s) => s.setLastImportAt)

  const actions = useActionsStore((s) => s.actions)
  const replaceActions = useActionsStore((s) => s.replaceActions)

  const updateReportData = useReportStore((s) => s.updateData)

  const [importMessage, setImportMessage] = useState<string | null>(null)
  const [importWarnings, setImportWarnings] = useState<string[]>([])

  async function handleImportFile(file: File): Promise<boolean> {
    setImportMessage(null)
    setImportWarnings([])
    // Messages dans la langue choisie au moment de l'import.
    const { t, lang } = makeI18n(currentLang())
    if (file.size > MAX_IMPORT_BYTES) {
      const size = (file.size / 1024 / 1024).toFixed(1)
      setImportMessage(
        t(
          `Fichier trop volumineux (${size} Mo, maximum 5 Mo). Vérifiez qu'il s'agit bien du fichier de suivi IA4CYB.`,
          `File too large (${size} MB, 5 MB maximum). Check that this is the AI4CYB tracking file.`,
        ),
      )
      return false
    }
    try {
      const result = await parseCombinedFile(file, actions)
      const parts: string[] = []
      // Vrai dès qu'un onglet a réellement modifié des données : seul cas où la date de mise à jour
      // et l'historique avancent (un onglet présent mais sans ligne reconnue ne compte pas).
      let changed = false

      if (result.pilotage) {
        const { valueUpdates, targetUpdates, unmatched } = result.pilotage
        const touched = new Set([...Object.keys(valueUpdates), ...Object.keys(targetUpdates)])
        const ignored =
          unmatched.length > 0
            ? t(` (${unmatched.length} ligne(s) ignorée(s))`, ` (${unmatched.length} ${en(unmatched.length, "row", "rows")} ignored)`)
            : ""
        if (touched.size > 0) {
          applyPilotageImport(valueUpdates, targetUpdates)
          changed = true
          parts.push(
            t(
              `Pilotage : ${touched.size} objectif(s) mis à jour${ignored}.`,
              `Steering: ${touched.size} ${en(touched.size, "objective", "objectives")} updated${ignored}.`,
            ),
          )
        } else {
          parts.push(t(`Pilotage : aucun objectif reconnu, rien n'a été modifié${ignored}.`, `Steering: no objective recognised, nothing was changed${ignored}.`))
        }
      }

      if (result.actions) {
        const { actions: imported, created, updated, removed, unmatchedObjectives, skippedNoTitle, unreadableDueDates } =
          result.actions
        replaceActions(imported)
        changed = true
        parts.push(
          lang === "en"
            ? `Actions: ${imported.length} in total — ${created} created, ${updated} updated` +
                (removed > 0 ? `, ${removed} removed as no longer in the file` : "") +
                (skippedNoTitle > 0 ? `, ${skippedNoTitle} ${en(skippedNoTitle, "row", "rows")} without a title ignored` : "") +
                (unmatchedObjectives.length > 0
                  ? `, ${unmatchedObjectives.length} ${en(unmatchedObjectives.length, "objective", "objectives")} not recognised`
                  : "") +
                (unreadableDueDates.length > 0
                  ? `, ${unreadableDueDates.length} unreadable due ${en(unreadableDueDates.length, "date", "dates")} (previous due date kept)`
                  : "") +
                "."
            : `Actions : ${imported.length} au total — ${created} créée(s), ${updated} mise(s) à jour` +
                (removed > 0 ? `, ${removed} retirée(s) car absente(s) du fichier` : "") +
                (skippedNoTitle > 0 ? `, ${skippedNoTitle} ligne(s) sans titre ignorée(s)` : "") +
                (unmatchedObjectives.length > 0 ? `, ${unmatchedObjectives.length} objectif(s) non reconnu(s)` : "") +
                (unreadableDueDates.length > 0
                  ? `, ${unreadableDueDates.length} échéance(s) illisible(s) (échéance précédente conservée)`
                  : "") +
                ".",
        )
      }

      if (result.dashboard) {
        const { template, rows } = result.dashboard
        updateReportData(template, rows, "import")
        changed = true
        parts.push(t(`Dashboard : ${rows.length} agent(s) mis à jour.`, `Dashboard: ${rows.length} ${en(rows.length, "agent", "agents")} updated.`))
      }

      if (changed) {
        setLastImportAt(new Date().toISOString())
        // Photo des chiffres après import, pour « Depuis la dernière mise à jour », datée du jour local.
        const pilotage = usePilotageStore.getState()
        useHistoryStore
          .getState()
          .addSnapshot(makeSnapshot(todayIso(), pilotage.values, pilotage.targets, useReportStore.getState().report))
      }
      setImportWarnings(result.warnings)
      setImportMessage(
        parts.length > 0
          ? parts.join(" ")
          : t(
              "Aucun onglet reconnu dans ce fichier. Utilisez le modèle téléchargé (onglets « Suivi pilotage », « Actions », « Agents IA4CYB »).",
              "No recognised sheet in this file. Use the downloaded template (sheets “Suivi pilotage” for steering, “Actions”, and “Agents IA4CYB” for the agents).",
            ),
      )
      return true
    } catch {
      setImportMessage(
        t(
          "Impossible de lire ce fichier. Vérifiez qu'il s'agit bien d'un export du modèle (.xlsx).",
          "Unable to read this file. Check that it is an export of the template (.xlsx).",
        ),
      )
      return false
    }
  }

  return { importMessage, importWarnings, handleImportFile }
}
