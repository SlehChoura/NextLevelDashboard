import type { Criterion, DataRow } from "../../types"
import { useI18n } from "../../i18n"

/**
 * Détail des agents d'une catégorie précise, affiché après un clic sur une barre/part de
 * graphique de répartition.
 */
export function CategoryFocus({
  title,
  labelCriterion,
  rows,
  onClose,
}: {
  title: string
  labelCriterion: Criterion
  rows: DataRow[]
  onClose: () => void
}) {
  const { t } = useI18n()
  return (
    <div className="print-break-avoid rounded-xl border border-[var(--color-accent)]/25 bg-[var(--color-accent)]/[0.04] p-4 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div className="text-xs font-semibold uppercase tracking-wide text-[var(--color-accent)]">
          {t("Focus", "Focus")} — {title} ({rows.length})
        </div>
        <button
          onClick={onClose}
          className="no-print text-xs font-medium text-[var(--color-text-muted)] underline hover:text-[var(--color-text)]"
        >
          {t("Fermer", "Close")}
        </button>
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {rows.map((row) => (
          <div
            key={row.__id}
            className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-sm font-medium text-[var(--color-text)]"
          >
            {row[labelCriterion.key]}
          </div>
        ))}
        {rows.length === 0 && (
          <div className="text-sm text-[var(--color-text-muted)]">{t("Aucun agent dans cette catégorie.", "No agent in this category.")}</div>
        )}
      </div>
    </div>
  )
}
