import * as XLSX from "xlsx"
import { ACTIONS_SHEET_NAME, DASHBOARD_SHEET_NAME, PILOTAGE_SHEET_NAME } from "../lib/combinedFormat"
import { buildCombinedWorkbook } from "../lib/combinedImport"
import { PILOTAGE_OBJECTIVES } from "../lib/pilotage"
import { DASHBOARD_HEADERS, DASHBOARD_ROWS, SEED_ACTIONS } from "../lib/seedData"

/**
 * Fichier de suivi combiné de référence, reconstruit à partir des données initiales : les onglets
 * pilotage et actions sont ceux du modèle téléchargeable, l'onglet agents reprend les lignes réelles
 * (et non la ligne d'exemple du modèle). Passé par une écriture/relecture .xlsx complète pour
 * reproduire fidèlement un import de fichier.
 */
export function referenceWorkbook(): XLSX.WorkBook {
  const values = Object.fromEntries(PILOTAGE_OBJECTIVES.map((o) => [o.id, o.defaultCurrent]))
  const targets = Object.fromEntries(PILOTAGE_OBJECTIVES.map((o) => [o.id, o.target]))
  const workbook = buildCombinedWorkbook(values, targets, SEED_ACTIONS)
  workbook.Sheets[DASHBOARD_SHEET_NAME] = XLSX.utils.aoa_to_sheet([DASHBOARD_HEADERS, ...DASHBOARD_ROWS])
  return roundTrip(workbook)
}

/** Écrit puis relit le classeur au format .xlsx, comme lors d'un import depuis un fichier. */
export function roundTrip(workbook: XLSX.WorkBook): XLSX.WorkBook {
  const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" })
  return XLSX.read(buffer, { cellDates: true })
}

/** Construit un classeur à partir de tableaux (première ligne = en-têtes), un par onglet. */
export function workbookFrom(sheets: Partial<Record<string, unknown[][]>>): XLSX.WorkBook {
  const workbook = XLSX.utils.book_new()
  for (const [name, rows] of Object.entries(sheets)) {
    if (rows) XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet(rows), name)
  }
  return roundTrip(workbook)
}

export { ACTIONS_SHEET_NAME, DASHBOARD_SHEET_NAME, PILOTAGE_SHEET_NAME }

/**
 * Écarts réels du fichier de suivi du 06/12, repris dans les données de référence : une action
 * sans porteur, et trois chiffres du pilotage qui ne correspondent pas à l'onglet agents (14 agents
 * disponibles pour 12 listés, 10 publiés sur AI Showcase pour 9 « Oui », 10 industrialisés pour 11
 * « Oui »). À retirer quand le fichier sera corrigé.
 */
export const KNOWN_REFERENCE_WARNINGS = [
  "[Actions] Ligne 29 : action « Etablir règles de protections des données » sans porteur.",
  "[Cohérence entre onglets] « Agents disponibles » vaut 14 dans l'onglet Suivi pilotage, mais l'onglet Agents IA4CYB compte 12 agents — à vérifier.",
  "[Cohérence entre onglets] « Agents AI4CYB publiés sur AI Showcase » vaut 10 dans l'onglet Suivi pilotage, " +
    "mais l'onglet Agents IA4CYB compte 9 agents avec « Oui » en « Publication dans le showcase AI » — à vérifier.",
  "[Cohérence entre onglets] « Agents industrialisés » vaut 10 dans l'onglet Suivi pilotage, " +
    "mais l'onglet Agents IA4CYB compte 11 agents avec « Oui » en « Agent industrialisé » — à vérifier.",
]
