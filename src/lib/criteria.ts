import type { Lang } from "../i18n"
import { formatPercent, translateTerm } from "../i18n/terms"
import type { Criterion, CriterionOption, DataRow, ReportTemplate } from "../types"
import { normalizeText, parseNumber } from "./cellParsing"


/** Trouve un critère par un mot-clé contenu dans son libellé (insensible aux accents/casse). */
export function findCriterionByKeyword(template: ReportTemplate, keyword: string): Criterion | undefined {
  const needle = normalizeText(keyword)
  return template.criteria.find((c) => normalizeText(c.label).includes(needle))
}

export function getOption(criterion: Criterion, rawValue: unknown): CriterionOption | undefined {
  if (!criterion.options) return undefined
  const value = String(rawValue ?? "").trim().toLowerCase()
  return criterion.options.find(
    (o) => o.value.toLowerCase() === value || o.label.toLowerCase() === value,
  )
}

/**
 * Valeur d'une cellule telle qu'affichée. Avec `lang` = "en", les libellés connus du fichier de suivi
 * (statuts, Oui/Non…) sont traduits et les dates suivent le format britannique.
 */
export function formatCellValue(criterion: Criterion, rawValue: unknown, lang: Lang = "fr"): string {
  if (rawValue === null || rawValue === undefined || rawValue === "") return "—"
  if (criterion.type === "select" || criterion.type === "severity" || criterion.type === "status") {
    return translateTerm(getOption(criterion, rawValue)?.label ?? String(rawValue), lang)
  }
  if (criterion.type === "percent") {
    const n = Number(rawValue)
    return Number.isFinite(n) ? formatPercent(n, lang) : String(rawValue)
  }
  if (criterion.type === "date") {
    return formatDateValue(rawValue, lang === "en" ? "en-GB" : "fr-FR")
  }
  return String(rawValue)
}

export function formatDateValue(rawValue: unknown, locale: string = "fr-FR"): string {
  if (rawValue === null || rawValue === undefined || rawValue === "") return "—"
  const d = new Date(String(rawValue))
  if (Number.isNaN(d.getTime())) return String(rawValue)
  return d.toLocaleDateString(locale)
}

/** Regroupe les lignes par valeur d'un critère et compte les occurrences non vides. */
export function countByCriterion(
  rows: DataRow[],
  criterion: Criterion,
): { key: string; label: string; count: number; color?: string }[] {
  const counts = new Map<string, number>()
  for (const row of rows) {
    const raw = row[criterion.key]
    if (raw === null || raw === undefined || raw === "") continue
    const key = String(raw).trim().toLowerCase()
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  return Array.from(counts.entries()).map(([key, count]) => {
    const option = criterion.options?.find(
      (o) => o.value.toLowerCase() === key || o.label.toLowerCase() === key,
    )
    return {
      key,
      label: option?.label ?? key,
      count,
      color: option?.color,
    }
  })
}

export function averageOfNumeric(rows: DataRow[], key: string): number | null {
  // Une cellule vide n'est pas un 0 : elle est exclue de la moyenne.
  const values = rows.map((r) => parseNumber(r[key])).filter((n): n is number => n !== null)
  if (values.length === 0) return null
  return values.reduce((a, b) => a + b, 0) / values.length
}
