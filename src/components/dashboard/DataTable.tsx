import { useMemo, useState } from "react"
import { ArrowDown, ArrowUp, Check } from "lucide-react"
import type { Criterion, DataRow, ReportTemplate } from "../../types"
import { averageOfNumeric, formatCellValue, getOption } from "../../lib/criteria"
import { parseNumber } from "../../lib/cellParsing"
import { shortTerm } from "../../i18n/terms"
import { Badge } from "../common/Badge"
import { useI18n } from "../../i18n"

const isBadge = (c: Criterion) => c.type === "select" || c.type === "severity" || c.type === "status"
const isNumeric = (c: Criterion) => c.type === "percent" || c.type === "number"

/** Case de maturité : une seule teinte, plus foncée quand l'agent est plus avancé, et toujours le chiffre. */
function MaturityCell({ value, text }: { value: number | null; text: string }) {
  if (value === null) return <span className="block py-2 text-center text-[var(--color-text-muted)]">—</span>
  const level = Math.max(0, Math.min(100, value))
  return (
    <span
      className={`print-exact block rounded-md py-2 text-center text-xs font-semibold tabular-nums ${level >= 70 ? "text-white" : "text-[var(--color-primary-dark)]"}`}
      style={{ backgroundColor: `color-mix(in srgb, var(--color-accent) ${6 + level * 0.9}%, white)` }}
    >
      {text}
    </span>
  )
}

/**
 * Détail par agent : la maturité se lit comme une carte de chaleur, les réponses Oui/Non comme des
 * coches. Un clic sur un en-tête trie le tableau ; la dernière ligne donne moyennes et totaux.
 */
export function DataTable({
  template,
  rows,
  onSelect,
}: {
  template: ReportTemplate
  rows: DataRow[]
  /** Rend le nom de chaque ligne cliquable (ouvre la fiche de l'agent). */
  onSelect?: (row: DataRow) => void
}) {
  const { t, term, lang, locale, percent } = useI18n()
  const [sort, setSort] = useState<{ key: string; descending: boolean } | null>(null)

  const sorted = useMemo(() => {
    const criterion = sort && template.criteria.find((c) => c.key === sort.key)
    if (!sort || !criterion) return rows
    const direction = sort.descending ? -1 : 1
    return rows.slice().sort((a, b) => {
      if (!isNumeric(criterion)) return direction * String(a[sort.key] ?? "").localeCompare(String(b[sort.key] ?? ""), locale)
      const [x, y] = [parseNumber(a[sort.key]), parseNumber(b[sort.key])]
      // Une case vide reste en bas, quel que soit le sens du tri.
      if (x === null || y === null) return Number(x === null) - Number(y === null)
      return direction * (x - y)
    })
  }, [rows, sort, template.criteria, locale])

  function toggleSort(c: Criterion) {
    // Les chiffres se trient d'abord du plus grand au plus petit, les textes de A à Z.
    setSort((s) => (s?.key !== c.key ? { key: c.key, descending: isNumeric(c) } : s.descending === isNumeric(c) ? { key: c.key, descending: !s.descending } : null))
  }

  function cell(c: Criterion, row: DataRow) {
    const text = formatCellValue(c, row[c.key], lang)
    if (c.role === "label") {
      const [name, ...rest] = text.split(" – ")
      const label = (
        <>
          <span className="block font-medium">{name}</span>
          {rest.length > 0 && <span className="block text-xs font-normal text-[var(--color-text-muted)]">{rest.join(" – ")}</span>}
        </>
      )
      if (!onSelect) return label
      return (
        <button type="button" onClick={() => onSelect(row)} className="text-left text-[var(--color-accent)] hover:underline">
          {label}
        </button>
      )
    }
    if (c.type === "percent") return <MaturityCell value={parseNumber(row[c.key])} text={text} />
    if (c.type === "number") return <span className="block text-right font-semibold tabular-nums">{text}</span>
    if (!isBadge(c) || !row[c.key]) return <span className="text-[var(--color-text-muted)]">{text}</span>
    const raw = String(row[c.key]).trim().toLowerCase()
    if (raw === "oui") {
      return (
        <span title={text} className="print-exact inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--color-success)] text-white">
          <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden />
          <span className="sr-only">{text}</span>
        </span>
      )
    }
    if (raw === "non") return <span className="text-[var(--color-text-muted)]">{text}</span>
    const option = getOption(c, row[c.key])
    return (
      <span title={text} className="whitespace-nowrap">
        <Badge label={shortTerm(option?.label ?? text, lang)} color={option?.color ?? "neutral"} />
      </span>
    )
  }

  return (
    <div className="relative overflow-x-auto rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-card)]">
      <table className="w-full min-w-[960px] text-left text-sm print:min-w-0">
        <thead>
          <tr>
            {template.criteria.map((c) => {
              const active = sort?.key === c.key
              return (
                <th
                  key={c.key}
                  aria-sort={active ? (sort.descending ? "descending" : "ascending") : undefined}
                  className={`border-b border-[var(--color-border)] py-3 text-[11px] font-semibold text-[var(--color-text-muted)] ${c.type === "percent" ? "min-w-14 px-0.5 print:min-w-0" : "px-1.5 first:pl-4 last:pr-4 print:px-1"}`}
                >
                  <button
                    type="button"
                    onClick={() => toggleSort(c)}
                    title={t(`Trier par ${term(c.label).toLowerCase()}`, `Sort by ${term(c.label).toLowerCase()}`)}
                    className={`inline-flex w-full items-center gap-1 leading-tight hover:text-[var(--color-accent)] ${active ? "text-[var(--color-accent)]" : ""} ${c.type === "percent" ? "justify-center text-center" : c.type === "number" ? "justify-end" : "text-left"}`}
                  >
                    {shortTerm(c.label, lang)}
                    {active && (sort.descending ? <ArrowDown className="h-3 w-3" aria-hidden /> : <ArrowUp className="h-3 w-3" aria-hidden />)}
                  </button>
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody>
          {sorted.map((row) => (
            <tr key={row.__id} className="hover:bg-[var(--color-bg)]">
              {template.criteria.map((c) => (
                <td
                  key={c.key}
                  className={`border-b border-[var(--color-border)] align-middle text-[var(--color-text)] ${c.type === "percent" ? "px-0.5 py-1" : "px-1.5 py-2.5 first:pl-4 print:px-1"} ${c.role === "label" ? "min-w-40 print:min-w-0" : ""}`}
                >
                  {cell(c, row)}
                </td>
              ))}
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td colSpan={template.criteria.length} className="px-3 py-6 text-center text-sm text-[var(--color-text-muted)]">
                {t("Aucune donnée.", "No data.")}
              </td>
            </tr>
          )}
        </tbody>
        {rows.length > 0 && (
          <tfoot>
            <tr className="font-semibold text-[var(--color-primary)]">
              {template.criteria.map((c) => {
                if (c.role === "label") {
                  return (
                    <th key={c.key} scope="row" className="px-1.5 py-3 first:pl-4 print:px-1 text-left font-semibold">
                      {t("Moyenne ou total", "Average or total")}
                    </th>
                  )
                }
                if (c.type === "percent") {
                  const average = averageOfNumeric(rows, c.key)
                  return (
                    <td key={c.key} className="px-0.5 py-3 text-center text-xs tabular-nums">
                      {average === null ? "—" : percent(Math.round(average))}
                    </td>
                  )
                }
                if (c.type === "number") {
                  return (
                    <td key={c.key} className="px-1.5 py-3 first:pl-4 print:px-1 text-right tabular-nums">
                      {rows.reduce((sum, row) => sum + (parseNumber(row[c.key]) ?? 0), 0)}
                    </td>
                  )
                }
                const yes = rows.filter((row) => String(row[c.key] ?? "").trim().toLowerCase() === "oui").length
                return (
                  <td key={c.key} className="px-1.5 py-3 first:pl-4 print:px-1 text-xs tabular-nums">
                    {yes > 0 ? `${yes} / ${rows.length}` : ""}
                  </td>
                )
              })}
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  )
}
