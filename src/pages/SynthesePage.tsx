import { Link } from "react-router-dom"
import { Check } from "lucide-react"
import { Logo } from "../components/common/Logo"
import { plural } from "../lib/plural"
import { Badge } from "../components/common/Badge"
import { HeroKpi } from "../components/common/HeroKpi"
import { ChangesSinceUpdate } from "../components/common/ChangesSinceUpdate"
import { DataTable } from "../components/dashboard/DataTable"
import { useReportStore } from "../store/reportStore"
import { usePilotageStore } from "../store/pilotageStore"
import { useActionsStore } from "../store/actionsStore"
import { useHistoryStore } from "../store/historyStore"
import { dashboardMetrics } from "../lib/dashboardMetrics"
import { latestDiff, shortDate } from "../lib/history"
import { isClientReadyStatus } from "../lib/fixedFormatImport"
import { isLate, openActionsByDueDate, todayIso } from "../lib/actions"
import { computeStatus, isEventReached, PILOTAGE_OBJECTIVES, progressPercent, visibleStatus } from "../lib/pilotage"
import { useI18n } from "../i18n"
import { actionDueLabel, categoryLabel, visibleStatusLabel } from "../i18n/shared"

const ACTIONS_SHOWN = 5

const th = "border-b border-[var(--color-border)] px-2.5 py-1.5 text-left text-[11px] font-medium uppercase text-[var(--color-text-muted)]"
const td = "border-b border-[var(--color-border)] px-2.5 py-1.5 align-top text-[var(--color-text)] print:py-1"

/**
 * Synthèse d'une page pour un comité : chiffres clés, évolutions, objectifs, actions à arbitrer et
 * agents utilisables en mission ; le détail par agent suit en annexe, sur une nouvelle page à
 * l'impression (« Imprimer / PDF »).
 */
export function SynthesePage() {
  const report = useReportStore((s) => s.report)
  const values = usePilotageStore((s) => s.values)
  const targets = usePilotageStore((s) => s.targets)
  const actions = useActionsStore((s) => s.actions)
  const snapshots = useHistoryStore((s) => s.snapshots)
  const { t, n, lang, date, percent, quantity, objective: objectiveText } = useI18n()

  const diff = latestDiff(snapshots)
  const dataDate = snapshots.at(-1)?.date
  const metrics = dashboardMetrics(report)
  const since = diff ? shortDate(diff.from) : ""
  const dashboardDelta = (label: string) => {
    const c = diff?.dashboard.find((d) => d.label === label)
    return c ? { value: c.to - c.from, since } : undefined
  }

  const objectives = PILOTAGE_OBJECTIVES.map((objective) => {
    const current = values[objective.id] ?? objective.defaultCurrent
    const target = targets[objective.id] ?? objective.target
    return {
      objective,
      current,
      target,
      status: visibleStatus(computeStatus(objective, current, target)),
      percent: progressPercent(objective, current, target),
      revised: diff?.targetRevisions.some((r) => r.objective.id === objective.id && r.to === target) ?? false,
    }
  })
  const industrialised = objectives.find((o) => o.objective.id === "agents_industrialises")
  const industrialisedChange = diff?.progress.find((c) => c.objective.id === "agents_industrialises")
  const unlocked = objectives.filter((o) => o.status === "unlocked").length

  const today = todayIso()
  const openActions = openActionsByDueDate(actions)
  const late = openActions.filter((a) => isLate(a, today))

  const statusCriterion = report.template.criteria.find((c) => c.key === report.template.statusKey)
  const readyAgents = statusCriterion
    ? report.rows.filter((row) => isClientReadyStatus(String(row[statusCriterion.key] ?? "")))
    : []

  return (
    <div className="print-page print-zoom mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
      <div className="no-print mb-4 flex items-center justify-between gap-3">
        <Link to="/" className="text-sm text-[var(--color-text-muted)] hover:underline">
          ← {t("Accueil", "Home")}
        </Link>
        <button
          onClick={() => window.print()}
          className="rounded-full px-4 py-2 text-xs font-semibold text-white"
          style={{ backgroundColor: "var(--color-accent)" }}
        >
          {t("Imprimer / PDF", "Print / PDF")}
        </button>
      </div>

      <header className="flex items-center gap-4 border-b-4 border-[var(--color-accent)] pb-4">
        <Logo size={44} />
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-accent)]">{t("Comité IA4CYB", "AI4CYB committee")}</p>
          <h1 className="text-3xl font-semibold tracking-tight text-[var(--color-primary)] print:text-2xl">{t("Synthèse des agents IA4CYB", "AI4CYB agents summary")}</h1>
          <p className="text-sm text-[var(--color-text-muted)]">
            {t("Données au", "Data as of")} {dataDate ? date(dataDate) : "—"} ·{" "}
            {lang === "en"
              ? `${n(unlocked, ["", ""], ["objective met", "objectives met"])} out of ${objectives.length} · ${n(late.length, ["", ""], ["overdue action", "overdue actions"])}`
              : `${plural(unlocked, "objectif atteint", "objectifs atteints")} sur ${objectives.length} · ${plural(late.length, "action")} en retard`}
          </p>
        </div>
      </header>

      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4 print:mt-3 print:grid-cols-4">
        <HeroKpi
          label={t("Agents IA4CYB", "AI4CYB agents")}
          value={String(metrics.agents)}
          sub={t("suivis", "tracked")}
          delta={dashboardDelta("Agents IA4CYB suivis")}
        />
        {industrialised && (
          <HeroKpi
            label={t("Industrialisés", "Industrialised")}
            value={String(industrialised.current)}
            sub={t(`cible : ${industrialised.target}`, `target: ${industrialised.target}`)}
            progress={{ current: industrialised.current, target: industrialised.target }}
            delta={industrialisedChange ? { value: industrialisedChange.to - industrialisedChange.from, since } : undefined}
          />
        )}
        <HeroKpi
          label={t("Missions réalisées", "Engagements delivered")}
          value={String(metrics.missions)}
          sub={t("somme par agent", "sum per agent")}
          delta={dashboardDelta("Missions réalisées (somme par agent)")}
        />
        <HeroKpi
          label={t("Utilisables en mission", "Usable in engagements")}
          value={String(metrics.ready)}
          sub={t(`sur ${metrics.agents} agents`, `out of ${metrics.agents} agents`)}
          delta={dashboardDelta("Agents utilisables en mission")}
        />
      </div>

      <div className="mt-4">
        <ChangesSinceUpdate diff={diff} />
      </div>

      <section className="print-break-avoid mt-4 overflow-x-auto rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-card)]">
        <h2 className="px-4 pt-3 text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
          {t("Objectifs du pilotage", "Steering objectives")}
        </h2>
        <table className="mt-2 w-full text-sm">
          <thead>
            <tr>
              <th className={th}>{t("Catégorie", "Category")}</th>
              <th className={th}>{t("Objectif", "Objective")}</th>
              <th className={th}>{t("Actuel / cible", "Current / target")}</th>
              <th className={th}>{t("Avancement", "Progress")}</th>
              <th className={th}>{t("Statut", "Status")}</th>
            </tr>
          </thead>
          <tbody>
            {objectives.map((o) => (
              <tr key={o.objective.id}>
                <td className={`${td} whitespace-nowrap text-xs text-[var(--color-text-muted)]`}>
                  {categoryLabel(o.objective.category, lang)}
                </td>
                <td className={td}>{objectiveText(o.objective).label}</td>
                <td className={`${td} whitespace-nowrap`}>
                  {isEventReached(o.objective, o.current, o.target) ? t("Réalisé", "Done") : `${o.current} / ${quantity(o.target, objectiveText(o.objective).unit)}`}
                  {o.revised && (
                    <span className="ml-1 text-[11px] font-semibold text-[var(--color-warning)]">{t("cible révisée", "target revised")}</span>
                  )}
                </td>
                <td className={`${td} whitespace-nowrap`}>{percent(o.percent)}</td>
                <td className={`${td} whitespace-nowrap`}>
                  <Badge label={visibleStatusLabel(o.status, lang)} color={o.status === "unlocked" ? "success" : "warning"} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <div className="mt-4 grid gap-4 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] print:grid-cols-[3fr_2fr]">
        <section className="print-break-avoid overflow-x-auto rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-card)]">
          <h2 className="px-4 pt-3 text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
            {late.length > 0 ? t(`Actions à arbitrer (${late.length} en retard)`, `Actions for decision (${late.length} overdue)`) : t("Prochaines échéances", "Next due dates")}
          </h2>
          <table className="mt-2 w-full text-sm">
            <tbody>
              {openActions.slice(0, ACTIONS_SHOWN).map((a) => (
                <tr key={a.id}>
                  <td className={td}>
                    {a.title} <span className="text-xs text-[var(--color-text-muted)]">— {a.owner}</span>
                  </td>
                  <td className={`${td} whitespace-nowrap text-right`}>
                    {actionDueLabel(a, lang, date)}
                    {isLate(a, today) && (
                      <span className="ml-1.5 inline-block">
                        <Badge label={t("En retard", "Overdue")} color="danger" />
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {openActions.length > ACTIONS_SHOWN && (
            <p className="px-4 py-2 text-xs text-[var(--color-text-muted)]">
              +{" "}
              {n(
                openActions.length - ACTIONS_SHOWN,
                ["autre action ouverte", "autres actions ouvertes"],
                ["other open action", "other open actions"],
              )}
            </p>
          )}
        </section>

        <section className="print-break-avoid rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-card)] p-4">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
            {t("Agents utilisables en mission", "Agents usable in engagements")} ({readyAgents.length})
          </h2>
          <ul className="mt-2 space-y-1 text-sm text-[var(--color-text)] print:text-xs">
            {readyAgents.map((row) => (
              <li key={row.__id} className="flex items-start gap-2">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-success)]" strokeWidth={2.5} aria-hidden />
                {String(row.label ?? "")}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-[var(--color-text-muted)]">
            {lang === "en"
              ? `${metrics.propale} out of ${metrics.agents} agents ${metrics.propale === 1 ? "has" : "have"} a standard proposal.`
              : `${metrics.propale > 1 ? `${metrics.propale} agents sur ${metrics.agents} disposent` : `${metrics.propale} agent sur ${metrics.agents} dispose`} d'une propale type.`}
          </p>
        </section>
      </div>

      <section className="print-break-before print-annex mt-8">
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
          {t("Annexe : maturité par agent", "Appendix: maturity by agent")}
        </h2>
        <DataTable template={report.template} rows={report.rows} />
      </section>
    </div>
  )
}
