import * as XLSX from "xlsx"
import {
  ACT_COL_DUE_DATE,
  ACT_COL_KEY,
  ACT_COL_OBJECTIVE_KEY,
  ACT_COL_OBJECTIVE_LABEL,
  ACT_COL_OWNER,
  ACT_COL_STATUS,
  ACT_COL_TITLE,
  ACTIONS_SHEET_NAME,
  DASHBOARD_SHEET_NAME,
  normalizeText,
  PIL_COL_CURRENT,
  PIL_COL_KEY,
  PIL_COL_LABEL,
  PIL_COL_TARGET,
  PILOTAGE_SHEET_NAME,
  STATUS_SYNONYMS,
} from "./combinedFormat"
import { findObjectiveIdByKey, findObjectiveIdByLabel, PILOTAGE_OBJECTIVES } from "./pilotage"
import { DASHBOARD_HEADERS } from "./seedData"
import { cellNumber, isNotApplicable, LEADING_NUMBER, isRecurringDue, parseDateCell, readYesNo, toYesNo } from "./cellParsing"
import { knownColumnKind } from "./fixedFormatImport"

/**
 * Contrôle de cohérence d'un fichier de suivi combiné, indépendant de l'import lui-même : chaque
 * message décrit une anomalie (onglet, ligne/colonne Excel) qui ferait perdre ou mal interpréter
 * une donnée à l'import. Un fichier sans anomalie renvoie une liste vide.
 */
export function checkCombinedWorkbook(workbook: XLSX.WorkBook): string[] {
  return [
    ...checkPilotageSheet(workbook),
    ...checkActionsSheet(workbook),
    ...checkDashboardSheet(workbook),
    ...checkAcrossSheets(workbook),
  ]
}

interface Grid {
  headers: string[]
  /** Lignes de données avec leur numéro de ligne Excel (1 = ligne d'en-tête). */
  rows: { line: number; cells: unknown[] }[]
}

/** Lignes de l'onglet, valeurs brutes (`raw`) ou telles qu'affichées dans Excel (ex: "100%"). */
function readGrid(workbook: XLSX.WorkBook, sheetName: string, raw = true): Grid | null {
  const sheet = workbook.Sheets[sheetName]
  if (!sheet) return null
  const matrix = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, raw, defval: "", blankrows: true })
  const [headerRow = [], ...rest] = matrix
  return {
    headers: headerRow.map((h) => String(h ?? "").trim()),
    rows: rest
      .map((cells, i) => ({ line: i + 2, cells }))
      .filter(({ cells }) => cells.some((c) => String(c ?? "").trim() !== "")),
  }
}

function cellText(cells: unknown[], index: number): string {
  return index < 0 ? "" : String(cells[index] ?? "").trim()
}

function columnIndex(grid: Grid, header: string): number {
  return grid.headers.findIndex((h) => normalizeText(h) === normalizeText(header))
}

/** Cellules affichées d'une ligne de `grid`, retrouvées par leur numéro de ligne Excel. */
function shownCellsByLine(shown: Grid | null): Map<number, unknown[]> {
  return new Map((shown?.rows ?? []).map(({ line, cells }) => [line, cells]))
}

function requireColumns(grid: Grid, sheetName: string, headers: string[]): string[] {
  return headers
    .filter((h) => columnIndex(grid, h) < 0)
    .map((h) => `[${sheetName}] Colonne « ${h} » introuvable dans la ligne d'en-tête.`)
}

function objectiveLabel(id: string): string {
  return PILOTAGE_OBJECTIVES.find((o) => o.id === id)?.label ?? id
}

function checkPilotageSheet(workbook: XLSX.WorkBook): string[] {
  const grid = readGrid(workbook, PILOTAGE_SHEET_NAME)
  if (!grid) return []
  const sheet = PILOTAGE_SHEET_NAME
  const warnings = requireColumns(grid, sheet, [PIL_COL_KEY, PIL_COL_LABEL, PIL_COL_CURRENT, PIL_COL_TARGET])
  const keyCol = columnIndex(grid, PIL_COL_KEY)
  const labelCol = columnIndex(grid, PIL_COL_LABEL)
  const currentCol = columnIndex(grid, PIL_COL_CURRENT)
  const targetCol = columnIndex(grid, PIL_COL_TARGET)
  const seen = new Map<string, number>()
  const shown = shownCellsByLine(readGrid(workbook, PILOTAGE_SHEET_NAME, false))

  for (const { line, cells } of grid.rows) {
    const key = cellText(cells, keyCol)
    const label = cellText(cells, labelCol)
    const byKey = findObjectiveIdByKey(key)
    const byLabel = findObjectiveIdByLabel(label)
    const id = byKey ?? byLabel

    if (!id) {
      warnings.push(`[${sheet}] Ligne ${line} : objectif « ${label || key} » inconnu de l'application, ligne ignorée.`)
      continue
    }
    if (key && !byKey) {
      warnings.push(`[${sheet}] Ligne ${line} : clé « ${key} » inconnue (objectif reconnu par son libellé).`)
    } else if (label && byLabel !== id) {
      warnings.push(
        `[${sheet}] Ligne ${line} : le libellé « ${label} » ne correspond pas à la clé « ${key} » (« ${objectiveLabel(id)} »).`,
      )
    }
    if (seen.has(id)) {
      warnings.push(`[${sheet}] Ligne ${line} : objectif « ${objectiveLabel(id)} » en double (déjà ligne ${seen.get(id)}).`)
    }
    seen.set(id, line)
    const isPercentObjective = PILOTAGE_OBJECTIVES.find((o) => o.id === id)?.unit === "%"
    for (const [col, name] of [
      [currentCol, PIL_COL_CURRENT],
      [targetCol, PIL_COL_TARGET],
    ] as const) {
      if (col < 0) continue
      const value = cellNumber(cells[col], shown.get(line)?.[col])
      if (value !== null) {
        // Un objectif en % saisi 1 (ou 0,5) : sans doute une fraction ("100 %" tapé dans une cellule Standard).
        if (isPercentObjective && value > 0 && value <= 1) {
          warnings.push(
            `[${sheet}] Ligne ${line} : « ${name} » vaut ${value} pour un objectif en % (« ${objectiveLabel(id)} ») — vérifiez qu'il ne s'agit pas de ${value * 100} %.`,
          )
        }
        continue
      }
      const text = cellText(cells, col)
      warnings.push(
        text
          ? `[${sheet}] Ligne ${line} : « ${name} » n'est pas un nombre (« ${text} »), valeur ignorée.`
          : `[${sheet}] Ligne ${line} : « ${name} » vide, valeur inchangée.`,
      )
    }
  }

  for (const o of PILOTAGE_OBJECTIVES) {
    if (!seen.has(o.id)) warnings.push(`[${sheet}] Objectif « ${o.label} » absent du fichier (valeur inchangée).`)
  }
  return warnings
}

function sameText(a: string | undefined, b: string): boolean {
  return a !== undefined && normalizeText(a) === normalizeText(b)
}

function pilotageLabelsInFile(workbook: XLSX.WorkBook): Map<string, string> {
  const labels = new Map<string, string>()
  const grid = readGrid(workbook, PILOTAGE_SHEET_NAME)
  if (!grid) return labels
  const keyCol = columnIndex(grid, PIL_COL_KEY)
  const labelCol = columnIndex(grid, PIL_COL_LABEL)
  for (const { cells } of grid.rows) {
    const id = findObjectiveIdByKey(cellText(cells, keyCol))
    const label = cellText(cells, labelCol)
    if (id && label) labels.set(id, label)
  }
  return labels
}

function checkActionsSheet(workbook: XLSX.WorkBook): string[] {
  const grid = readGrid(workbook, ACTIONS_SHEET_NAME)
  if (!grid) return []
  const sheet = ACTIONS_SHEET_NAME
  const warnings = requireColumns(grid, sheet, [ACT_COL_TITLE, ACT_COL_STATUS])
  const col = {
    key: columnIndex(grid, ACT_COL_KEY),
    title: columnIndex(grid, ACT_COL_TITLE),
    owner: columnIndex(grid, ACT_COL_OWNER),
    objectiveKey: columnIndex(grid, ACT_COL_OBJECTIVE_KEY),
    objectiveLabel: columnIndex(grid, ACT_COL_OBJECTIVE_LABEL),
    status: columnIndex(grid, ACT_COL_STATUS),
    dueDate: columnIndex(grid, ACT_COL_DUE_DATE),
  }
  const seenTitles = new Map<string, number>()
  const seenKeys = new Map<string, number>()
  // Libellés tels qu'écrits dans l'onglet pilotage du même fichier : une action qui reprend ce
  // libellé (même avec une coquille) désigne bien le même objectif que sa clé.
  const fileLabels = pilotageLabelsInFile(workbook)

  for (const { line, cells } of grid.rows) {
    const title = cellText(cells, col.title)
    if (!title) {
      warnings.push(`[${sheet}] Ligne ${line} : action sans titre, ligne ignorée.`)
      continue
    }
    const normalizedTitle = normalizeText(title)
    if (seenTitles.has(normalizedTitle)) {
      warnings.push(`[${sheet}] Ligne ${line} : action « ${title} » en double (déjà ligne ${seenTitles.get(normalizedTitle)}).`)
    }
    seenTitles.set(normalizedTitle, line)

    // La clé rattache la ligne à une action existante : deux lignes avec la même clé visent la même action.
    const actionKey = cellText(cells, col.key)
    if (actionKey && seenKeys.has(actionKey)) {
      warnings.push(`[${sheet}] Ligne ${line} : clé « ${actionKey} » déjà utilisée ligne ${seenKeys.get(actionKey)} — chaque action doit avoir sa propre clé.`)
    }
    if (actionKey) seenKeys.set(actionKey, line)

    if (col.owner >= 0 && !cellText(cells, col.owner)) {
      warnings.push(`[${sheet}] Ligne ${line} : action « ${title} » sans porteur.`)
    }

    const key = cellText(cells, col.objectiveKey)
    const label = cellText(cells, col.objectiveLabel)
    const byKey = findObjectiveIdByKey(key)
    const byLabel = findObjectiveIdByLabel(label)
    if ((key || label) && !byKey && !byLabel) {
      warnings.push(`[${sheet}] Ligne ${line} : objectif lié « ${key || label} » inconnu, action non rattachée.`)
    } else if (key && !byKey) {
      warnings.push(`[${sheet}] Ligne ${line} : clé objectif « ${key} » inconnue (objectif reconnu par son libellé).`)
    } else if (byKey && label && byLabel !== byKey && !sameText(fileLabels.get(byKey), label)) {
      warnings.push(
        `[${sheet}] Ligne ${line} : « ${ACT_COL_OBJECTIVE_KEY} » (${key} = « ${objectiveLabel(byKey)} ») et « ${ACT_COL_OBJECTIVE_LABEL} » (« ${label} ») ne désignent pas le même objectif — la clé est retenue.`,
      )
    }

    const status = cellText(cells, col.status)
    if (!STATUS_SYNONYMS[normalizeText(status)]) {
      warnings.push(`[${sheet}] Ligne ${line} : statut « ${status} » non reconnu, « À faire » appliqué par défaut.`)
    }

    const due = col.dueDate >= 0 ? cells[col.dueDate] : ""
    if (parseDateCell(due) === null && !isRecurringDue(due)) {
      warnings.push(
        `[${sheet}] Ligne ${line} : échéance « ${String(due).trim()} » illisible (attendu : date Excel, JJ/MM/AAAA ou AAAA-MM-JJ), échéance précédente conservée.`,
      )
    }
  }
  return warnings
}

/** Colonnes de l'onglet agents attendues en pourcentage (0-1 dans Excel, ou texte "50%"). */
const PERCENT_HEADERS = new Set(["Portabilité", "Documentation", "Formation", "Communauté", "Ready to market"])
const COUNT_COLUMN = "Nombre de missions réalisées"

function checkDashboardSheet(workbook: XLSX.WorkBook): string[] {
  const grid = readGrid(workbook, DASHBOARD_SHEET_NAME)
  if (!grid) return []
  const sheet = DASHBOARD_SHEET_NAME
  const warnings: string[] = []

  // La colonne A porte le nom des agents : son intitulé est libre (« Nos agents IA4CYB », « AI4CYB »…).
  const present = new Set(grid.headers.slice(1).filter(Boolean).map(normalizeText))
  const expected = new Set(DASHBOARD_HEADERS.slice(1).map(normalizeText))
  for (const h of DASHBOARD_HEADERS.slice(1)) {
    if (!present.has(normalizeText(h))) warnings.push(`[${sheet}] Colonne attendue « ${h} » absente.`)
  }
  grid.headers.forEach((h, i) => {
    if (i > 0 && h && !expected.has(normalizeText(h))) {
      warnings.push(`[${sheet}] Colonne ${XLSX.utils.encode_col(i)} « ${h} » non prévue par le modèle (importée telle quelle).`)
    }
  })

  const agentRows = grid.rows.filter(({ cells }) => cellText(cells, 0) !== "")
  const seenAgents = new Map<string, number>()
  for (const { line, cells } of agentRows) {
    const agent = cellText(cells, 0)
    const normalized = normalizeText(agent)
    if (seenAgents.has(normalized)) {
      warnings.push(`[${sheet}] Ligne ${line} : agent « ${agent} » en double (déjà ligne ${seenAgents.get(normalized)}).`)
    }
    seenAgents.set(normalized, line)

    cells.forEach((cell, i) => {
      const value = String(cell ?? "").trim()
      if (i === 0 || value === "") return
      const header = grid.headers[i] ?? ""
      const where = `[${sheet}] ${XLSX.utils.encode_col(i)}${line} (${agent})`
      if (!header) {
        warnings.push(`${where} : valeur « ${value} » dans une colonne sans en-tête, ignorée à l'import.`)
        return
      }
      const canonical = DASHBOARD_HEADERS.find((h) => normalizeText(h) === normalizeText(header))
      const isNumber = typeof cell === "number" || LEADING_NUMBER.test(value)
      if (canonical && PERCENT_HEADERS.has(canonical) && !isNumber && !isNotApplicable(value)) {
        warnings.push(`${where} : « ${header} » devrait être un pourcentage (« ${value} »).`)
      }
      if (canonical === COUNT_COLUMN && !isNumber && !isNotApplicable(value)) {
        warnings.push(`${where} : « ${header} » devrait être un nombre (« ${value} »).`)
      }
      if (knownColumnKind(header) === "yesNo" && !readYesNo(value).recognised) {
        warnings.push(`${where} : « ${value} » non reconnu (attendu : Oui, Non, En cours ou N/A), compté « Non ».`)
      }
    })
  }

  for (const { line, cells } of grid.rows) {
    if (cellText(cells, 0) === "") {
      warnings.push(`[${sheet}] Ligne ${line} : ligne renseignée sans nom d'agent (colonne A), ignorée à l'import.`)
    }
  }
  return warnings
}

const SHOWCASE_HEADER = "Publication dans le showcase AI"
const INDUSTRIALISED_HEADER = "Agent industrialisé"

/**
 * Chiffres saisis deux fois, dans le pilotage et dans l'onglet agents : un écart signale qu'un des
 * deux onglets n'a pas été mis à jour. Signalé « à vérifier », sans rien modifier à l'import.
 */
function checkAcrossSheets(workbook: XLSX.WorkBook): string[] {
  const pilotage = readGrid(workbook, PILOTAGE_SHEET_NAME)
  const agents = readGrid(workbook, DASHBOARD_SHEET_NAME)
  if (!pilotage || !agents) return []

  const keyCol = columnIndex(pilotage, PIL_COL_KEY)
  const labelCol = columnIndex(pilotage, PIL_COL_LABEL)
  const currentCol = columnIndex(pilotage, PIL_COL_CURRENT)
  const shown = shownCellsByLine(readGrid(workbook, PILOTAGE_SHEET_NAME, false))
  const pilotageValue = (id: string): number | null => {
    const row = pilotage.rows.find(
      ({ cells }) => (findObjectiveIdByKey(cellText(cells, keyCol)) ?? findObjectiveIdByLabel(cellText(cells, labelCol))) === id,
    )
    return row && currentCol >= 0 ? cellNumber(row.cells[currentCol], shown.get(row.line)?.[currentCol]) : null
  }

  const agentRows = agents.rows.filter(({ cells }) => cellText(cells, 0) !== "")
  const showcaseCol = columnIndex(agents, SHOWCASE_HEADER)
  // Même lecture que l'import (« Fait », « X », un lien… valent Oui) : les chiffres comparés sont ceux affichés.
  const countYes = (col: number) => agentRows.filter(({ cells }) => toYesNo(cellText(cells, col)) === "oui").length
  const published = countYes(showcaseCol)
  const industrialisedCol = columnIndex(agents, INDUSTRIALISED_HEADER)

  const warnings: string[] = []
  const compare = (id: string, sheetCount: number, what: string) => {
    const value = pilotageValue(id)
    if (value !== null && value !== sheetCount) {
      warnings.push(
        `[Cohérence entre onglets] « ${objectiveLabel(id)} » vaut ${value} dans l'onglet ${PILOTAGE_SHEET_NAME}, ` +
          `mais l'onglet ${DASHBOARD_SHEET_NAME} compte ${sheetCount} ${what} — à vérifier.`,
      )
    }
  }
  compare("agents_disponibles", agentRows.length, "agents")
  if (showcaseCol >= 0) compare("publication_ai_showcase", published, `agents avec « Oui » en « ${SHOWCASE_HEADER} »`)
  if (industrialisedCol >= 0) {
    const before = warnings.length
    compare("agents_industrialises", countYes(industrialisedCol), `agents avec « Oui » en « ${INDUSTRIALISED_HEADER} »`)
    // « Fait » / « En cours » sont les valeurs de la colonne voisine « Parallax » du classeur de pilotage
    // (« Agent industrialisé » y vaut Oui / Non) : signe d'un export qui a lu la mauvaise colonne.
    const looksLikeParallax = agentRows.some(({ cells }) => /^(fait|en cours)$/.test(normalizeText(cellText(cells, industrialisedCol))))
    if (warnings.length > before && looksLikeParallax) {
      warnings.push(
        `[${DASHBOARD_SHEET_NAME}] La colonne « ${INDUSTRIALISED_HEADER} » contient « Fait » / « En cours », les valeurs de la colonne « Parallax » ` +
          `du classeur de pilotage (où « ${INDUSTRIALISED_HEADER} » vaut Oui / Non) : vérifiez la colonne lue par l'export.`,
      )
    }
  }
  return warnings
}
