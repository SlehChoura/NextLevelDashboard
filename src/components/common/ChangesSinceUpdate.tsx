import { AlertTriangle, History, Plus } from "lucide-react"
import { shortDate, type SnapshotDiff, type ValueChange } from "../../lib/history"
import { Card, CardTitle } from "../ui/Card"
import { useI18n } from "../../i18n"

function formatNumber(value: number, locale: string = "fr-FR"): string {
  return Number.isInteger(value) ? String(value) : value.toLocaleString(locale, { maximumFractionDigits: 1 })
}

function Delta({ change, upIsGood = true }: { change: ValueChange; upIsGood?: boolean }) {
  const { locale } = useI18n()
  const delta = change.to - change.from
  const good = upIsGood ? delta > 0 : delta < 0
  return (
    <span
      className="inline-flex items-center gap-1 text-xs font-semibold"
      style={{ color: good ? "var(--color-success)" : "var(--color-danger)" }}
    >
      <span aria-hidden>{delta > 0 ? "▲" : "▼"}</span>
      {delta > 0 ? "+" : "−"}
      {formatNumber(Math.abs(delta), locale)}
    </span>
  )
}

function Row({ change, label, children }: { change: ValueChange; label: string; children: React.ReactNode }) {
  const { locale } = useI18n()
  return (
    <li className="flex items-baseline justify-between gap-3 py-1.5 text-sm">
      <span className="min-w-0 text-[var(--color-text)]">{label}</span>
      <span className="flex shrink-0 items-baseline gap-2 whitespace-nowrap text-[var(--color-text-muted)]">
        {formatNumber(change.from, locale)} → <strong className="text-[var(--color-text)]">{formatNumber(change.to, locale)}</strong>
        {children}
      </span>
    </li>
  )
}

/**
 * Ce qui a bougé entre les deux dernières mises à jour des données : progrès des objectifs et des
 * agents, et cibles révisées — signalées à part, car un succès peut venir d'une cible abaissée.
 */
export function ChangesSinceUpdate({ diff }: { diff: SnapshotDiff | null }) {
  const { t, term, objective, locale } = useI18n()
  if (!diff) return null
  const empty =
    diff.progress.length === 0 && diff.dashboard.length === 0 && diff.targetRevisions.length === 0 && diff.added.length === 0

  return (
    <Card className="p-5 print:p-3">
      <CardTitle icon={<History className="h-4 w-4" />}>
        {t("Depuis la dernière mise à jour", "Since the last update")} ({shortDate(diff.from)} → {shortDate(diff.to)})
      </CardTitle>

      {empty && <p className="mt-2 text-sm text-[var(--color-text-muted)]">{t("Aucune évolution des chiffres.", "No change in the figures.")}</p>}

      <div className={diff.targetRevisions.length > 0 ? "print:grid print:grid-cols-2 print:items-start print:gap-4" : ""}>
        {(diff.progress.length > 0 || diff.dashboard.length > 0) && (
          <ul className="mt-2 divide-y divide-[var(--color-border)]">
            {diff.progress.map((c) => (
              <Row key={c.objective.id} change={c} label={objective(c.objective).label}>
                <Delta change={c} upIsGood={c.objective.direction === "up"} />
              </Row>
            ))}
            {diff.dashboard.map((c) => (
              <Row key={c.label} change={c} label={term(c.label)}>
                <Delta change={c} />
              </Row>
            ))}
          </ul>
        )}

        {diff.added.length > 0 && (
          <div className="mt-3">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-[var(--color-accent)]">
              <Plus className="h-3.5 w-3.5" aria-hidden /> {diff.added.length > 1 ? t("Nouveaux objectifs", "New objectives") : t("Nouvel objectif", "New objective")}
            </p>
            <ul className="mt-1">
              {diff.added.map((a) => (
                <li key={a.objective.id} className="flex items-baseline justify-between gap-3 py-1 text-sm">
                  <span className="min-w-0 text-[var(--color-text)]">{objective(a.objective).label}</span>
                  <span className="shrink-0 whitespace-nowrap text-[var(--color-text-muted)]">
                    <strong className="text-[var(--color-text)]">{formatNumber(a.value, locale)}</strong> / {formatNumber(a.target, locale)}{" "}
                    {objective(a.objective).unit}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {diff.targetRevisions.length > 0 && (
          <div className="mt-4 rounded-xl border border-[var(--color-warning)]/40 bg-[var(--color-warning)]/[0.06] p-3 print:mt-2">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-[var(--color-warning)]">
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden /> {diff.targetRevisions.length > 1 ? t("Cibles révisées", "Targets revised") : t("Cible révisée", "Target revised")}{" "}
              {t("le", "on")} {shortDate(diff.to)}
            </p>
            <ul className="mt-1">
              {diff.targetRevisions.map((c) => (
                <li key={c.objective.id} className="flex items-baseline justify-between gap-3 py-1 text-sm">
                  <span className="min-w-0 text-[var(--color-text)]">{objective(c.objective).label}</span>
                  <span className="shrink-0 whitespace-nowrap text-[var(--color-text-muted)]">
                    {t("cible", "target")} {formatNumber(c.from, locale)} →{" "}
                    <strong className="text-[var(--color-text)]">{formatNumber(c.to, locale)}</strong>{" "}
                    ({c.to < c.from ? t("abaissée", "lowered") : t("relevée", "raised")})
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
              {t(
                "Un objectif atteint grâce à une cible abaissée est signalé comme tel sur la page Pilotage.",
                "An objective met thanks to a lowered target is flagged as such on the Steering page.",
              )}
            </p>
          </div>
        )}
      </div>
    </Card>
  )
}
