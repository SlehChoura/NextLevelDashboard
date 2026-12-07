import { useMemo, useState } from "react"
import { PageHeader } from "../components/ui/PageHeader"
import { Bot, Check, GraduationCap, Megaphone, ServerCog, Trophy, type LucideIcon } from "lucide-react"
import { Link, useSearchParams } from "react-router-dom"
import { IndustrialisedAgentsDialog } from "../components/common/IndustrialisedAgentsDialog"
import { useReportStore } from "../store/reportStore"
import { industrialisedAgents, industrialisedCriterion } from "../lib/dashboardMetrics"
import { usePilotageStore } from "../store/pilotageStore"
import { useHistoryStore } from "../store/historyStore"
import { latestDiff, shortDate } from "../lib/history"
import { parseNumber } from "../lib/cellParsing"
import {
  CATEGORY_LABELS,
  computeStatus,
  OWNER_LABELS,
  PILOTAGE_OBJECTIVES,
  progressPercent,
  visibleStatus,
  VISIBLE_STATUS_LABELS,
  type PilotageCategory,
  type PilotageObjective,
  type PilotageOwner,
  type VisiblePilotageStatus,
} from "../lib/pilotage"
import { useI18n } from "../i18n"
import { categoryLabel, ownerLabel, visibleStatusLabel } from "../i18n/shared"

const CATEGORY_ICONS: Record<PilotageCategory, LucideIcon> = {
  competences: GraduationCap,
  agents: Bot,
  plateforme: ServerCog,
  notoriete: Megaphone,
}

const STATUS_BADGE_CLASS: Record<VisiblePilotageStatus, string> = {
  unlocked: "text-[var(--color-success)] bg-[var(--color-success)]/12",
  accelerate: "text-[var(--color-warning)] bg-[var(--color-warning)]/12",
}

const PROGRESS_BAR_COLOR: Record<VisiblePilotageStatus, string> = {
  unlocked: "var(--color-success)",
  accelerate: "var(--color-warning)",
}

function formatNumber(value: number, locale: string): string {
  return Number.isInteger(value) ? String(value) : value.toLocaleString(locale, { maximumFractionDigits: 1 })
}

function AchievementCard({
  objective,
  current,
  target,
  revision,
  agentList,
  onSave,
}: {
  objective: PilotageObjective
  current: number
  target: number
  /** Cible modifiée lors de la dernière mise à jour des données (`date` au format "05/10"). */
  revision?: { from: number; to: number; date: string }
  /** Liste d'agents consultable depuis la carte (ex: agents industrialisés, colonne K de l'onglet agents). */
  agentList?: { count: number; label: string; onOpen: () => void }
  onSave: (current: number, target: number) => void
}) {
  const { t, lang, locale, objective: objText } = useI18n()
  const text = objText(objective)
  const [editing, setEditing] = useState(false)
  const [currentDraft, setCurrentDraft] = useState(String(current))
  const [targetDraft, setTargetDraft] = useState(String(target))
  const [draftError, setDraftError] = useState<string | null>(null)
  const status = visibleStatus(computeStatus(objective, current, target))
  const percent = progressPercent(objective, current, target)
  const barWidth = Math.max(0, Math.min(100, percent))
  const CategoryIcon = CATEGORY_ICONS[objective.category]
  // Une révision n'est plus d'actualité si la cible a été modifiée depuis (saisie manuelle).
  const activeRevision = revision?.to === target ? revision : undefined
  // Objectif atteint seulement parce que la cible a été abaissée : à dire, pas à laisser deviner.
  const unlockedByRevision =
    activeRevision !== undefined &&
    status === "unlocked" &&
    visibleStatus(computeStatus(objective, current, activeRevision.from)) !== "unlocked"

  function save() {
    // Un champ vidé n'est pas un 0 : sans les deux nombres, rien n'est enregistré.
    const nCurrent = parseNumber(currentDraft)
    const nTarget = parseNumber(targetDraft)
    if (nCurrent === null || nTarget === null) {
      setDraftError(t("Saisissez un nombre pour la valeur actuelle et pour la cible.", "Enter a number for both the current value and the target."))
      return
    }
    onSave(nCurrent, nTarget)
    setDraftError(null)
    setEditing(false)
  }

  return (
    <article className="flex flex-col rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-card)] p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
            <CategoryIcon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wide text-[var(--color-text-muted)]">
              {categoryLabel(objective.category, lang)}
            </p>
            <h3 className="text-sm font-semibold text-[var(--color-text)]">{text.label}</h3>
          </div>
        </div>
        <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold whitespace-nowrap ${STATUS_BADGE_CLASS[status]}`}>
          {visibleStatusLabel(status, lang)}
        </span>
      </div>

      <p className="mt-3 text-sm text-[var(--color-text-muted)]">{text.description}</p>

      <div className="mt-4 flex items-end justify-between gap-4">
        <div>
          <strong className="block text-2xl font-bold text-[var(--color-text)]">{formatNumber(current, locale)}</strong>
          <span className="text-xs text-[var(--color-text-muted)]">{t("actuel", "current")} · {text.unit}</span>
        </div>
        <div className="text-right">
          <strong className="block text-2xl font-bold text-[var(--color-text-muted)]">{formatNumber(target, locale)}</strong>
          <span className="text-xs text-[var(--color-text-muted)]">{t("cible", "target")}</span>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-3">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--color-border)]">
          <div
            className="anim-bar h-full rounded-full transition-all"
            style={{ width: `${barWidth}%`, backgroundColor: PROGRESS_BAR_COLOR[status] }}
          />
        </div>
        <span className="min-w-[42px] text-right text-xs font-bold text-[var(--color-text)]">{percent}%</span>
      </div>

      {activeRevision && (
        <p className="mt-3 rounded-lg border border-[var(--color-warning)]/40 bg-[var(--color-warning)]/[0.06] px-2.5 py-1.5 text-xs text-[var(--color-text)]">
          <span className="font-semibold text-[var(--color-warning)]">
            {t("Cible révisée le", "Target revised on")} {activeRevision.date}
          </span>
          {t(" :", ":")}{" "}
          {formatNumber(activeRevision.from, locale)} → {formatNumber(activeRevision.to, locale)}
          {unlockedByRevision && t(" — objectif atteint grâce à cette révision", " — objective achieved thanks to this revision")}
        </p>
      )}

      {agentList && (
        <button
          type="button"
          onClick={agentList.onOpen}
          className="mt-3 self-start text-xs font-medium text-[var(--color-accent)] hover:underline"
        >
          {t("Voir les", "See the")} {agentList.count} {agentList.label} →
        </button>
      )}

      <div className="mt-3 flex justify-between gap-4 text-xs">
        <span className="text-[var(--color-text-muted)]">{t("Responsable", "Owner")}</span>
        <span className="font-medium text-[var(--color-text)]">{ownerLabel(objective.owner, lang)}</span>
      </div>

      <div className="mt-auto pt-4">
        {editing ? (
          <div className="space-y-2 border-t border-[var(--color-border)] pt-3">
            <div className="flex items-center gap-2">
              <label className="flex-1 text-xs text-[var(--color-text-muted)]">
                {t("Valeur actuelle", "Current value")}
                <input
                  type="number"
                  step="any"
                  value={currentDraft}
                  onChange={(e) => setCurrentDraft(e.target.value)}
                  autoFocus
                  className="mt-1 w-full rounded-lg border border-[var(--color-border)] px-2.5 py-1.5 text-sm text-[var(--color-text)]"
                />
              </label>
              <label className="flex-1 text-xs text-[var(--color-text-muted)]">
                {t("Cible", "Target")}
                <input
                  type="number"
                  step="any"
                  value={targetDraft}
                  onChange={(e) => setTargetDraft(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[var(--color-border)] px-2.5 py-1.5 text-sm text-[var(--color-text)]"
                />
              </label>
            </div>
            {draftError && (
              <p role="alert" className="text-xs text-[var(--color-danger)]">
                {draftError}
              </p>
            )}
            <div className="flex gap-2">
              <button
                onClick={save}
                className="flex-1 rounded-full px-4 py-2 text-xs font-semibold text-white"
                style={{ backgroundColor: "var(--color-accent)" }}
              >
                {t("Enregistrer", "Save")}
              </button>
              <button
                onClick={() => {
                  setDraftError(null)
                  setEditing(false)
                }}
                className="flex-1 rounded-lg border border-[var(--color-border)] px-3 py-1.5 text-xs font-medium text-[var(--color-text)]"
              >
                {t("Annuler", "Cancel")}
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => {
              setCurrentDraft(String(current))
              setTargetDraft(String(target))
              setEditing(true)
            }}
            className="w-full rounded-lg border border-[var(--color-border)] py-1.5 text-xs font-medium text-[var(--color-text)] hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]"
          >
            {t("Modifier la valeur ou la cible", "Edit the value or target")}
          </button>
        )}
      </div>
    </article>
  )
}

export function PilotagePage() {
  const values = usePilotageStore((s) => s.values)
  const targets = usePilotageStore((s) => s.targets)
  const setValue = usePilotageStore((s) => s.setValue)
  const setTarget = usePilotageStore((s) => s.setTarget)
  const { t, lang, locale, objective: objText } = useI18n()


  const [searchParams] = useSearchParams()
  const initialCategory = searchParams.get("categorie")
  const [categoryFilter, setCategoryFilter] = useState<PilotageCategory | "all">(
    initialCategory && initialCategory in CATEGORY_LABELS ? (initialCategory as PilotageCategory) : "all",
  )
  const diff = latestDiff(useHistoryStore((s) => s.snapshots))
  const report = useReportStore((s) => s.report)
  const industrialisedCount = industrialisedAgents(report).length
  const hasIndustrialisedColumn = industrialisedCriterion(report) !== undefined
  const [industrialisedOpen, setIndustrialisedOpen] = useState(false)
  const revisionOf = (objectiveId: string) => {
    const r = diff?.targetRevisions.find((c) => c.objective.id === objectiveId)
    return r && diff ? { from: r.from, to: r.to, date: shortDate(diff.to) } : undefined
  }
  const [statusFilter, setStatusFilter] = useState<VisiblePilotageStatus | "all">("all")
  const [ownerFilter, setOwnerFilter] = useState<PilotageOwner | "all">("all")

  const computed = useMemo(
    () =>
      PILOTAGE_OBJECTIVES.map((objective) => {
        const current = values[objective.id] ?? objective.defaultCurrent
        const target = targets[objective.id] ?? objective.target
        return {
          objective,
          current,
          target,
          status: visibleStatus(computeStatus(objective, current, target)),
          percent: progressPercent(objective, current, target),
        }
      }),
    [values, targets],
  )

  const unlockedCount = computed.filter((c) => c.status === "unlocked").length
  const accelerateCount = computed.filter((c) => c.status === "accelerate").length
  const averageProgress = Math.round(
    computed.reduce((sum, c) => sum + Math.min(100, c.percent), 0) / computed.length,
  )

  const nextSuccess = computed
    .filter((c) => c.status === "accelerate")
    .sort((a, b) => b.percent - a.percent)[0]

  const filtered = computed.filter(
    (c) =>
      (categoryFilter === "all" || c.objective.category === categoryFilter) &&
      (statusFilter === "all" || c.status === statusFilter) &&
      (ownerFilter === "all" || c.objective.owner === ownerFilter),
  )

  const unlockedItems = computed.filter((c) => c.status === "unlocked")

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
      <PageHeader
        title={t("Vos succès à atteindre", "Your achievements to unlock")}
        description={
        lang === "en" ? (
          <>
            Each objective is a concrete result to unlock. Adjust progress and targets as you go, manually or by{" "}
            <Link to="/donnees" className="text-[var(--color-accent)] hover:underline">
              updating the data
            </Link>
            .
          </>
        ) : (
          <>
            Chaque objectif est un résultat concret à débloquer. Ajustez l'avancement et les cibles au fil de l'eau,
            manuellement ou en{" "}
            <Link to="/donnees" className="text-[var(--color-accent)] hover:underline">
              mettant à jour les données
            </Link>
            .
          </>
        )
        }
      />

      <IndustrialisedAgentsDialog open={industrialisedOpen} onClose={() => setIndustrialisedOpen(false)} />

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-card)] p-4">
          <p className="text-[11px] font-bold uppercase tracking-wide text-[var(--color-text-muted)]">
            {t("Succès débloqués", "Achievements unlocked")}
          </p>
          <p className="mt-2 text-3xl font-bold text-[var(--color-success)]">{unlockedCount}</p>
          <p className="mt-1 text-xs text-[var(--color-text-muted)]">{t("objectifs atteints", "objectives achieved")}</p>
        </div>
        <div className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-card)] p-4">
          <p className="text-[11px] font-bold uppercase tracking-wide text-[var(--color-text-muted)]">
            {t("À accélérer", "To accelerate")}
          </p>
          <p className="mt-2 text-3xl font-bold text-[var(--color-warning)]">{accelerateCount}</p>
          <p className="mt-1 text-xs text-[var(--color-text-muted)]">{t("objectifs restants", "objectives remaining")}</p>
        </div>
        <div className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-card)] p-4">
          <p className="text-[11px] font-bold uppercase tracking-wide text-[var(--color-text-muted)]">
            {t("Avancement global", "Overall progress")}
          </p>
          <p className="mt-2 text-3xl font-bold text-[var(--color-accent)]">{averageProgress}%</p>
          <p className="mt-1 text-xs text-[var(--color-text-muted)]">{t("progression moyenne", "average progress")}</p>
        </div>
      </div>

      {nextSuccess && (
        <div className="mt-8 flex flex-col gap-4 rounded-xl border border-[var(--color-accent)]/25 bg-[var(--color-accent)]/5 p-5 sm:flex-row sm:items-center">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-white" style={{ background: "var(--gradient-brand)" }}>
            <Trophy className="h-6 w-6" strokeWidth={1.75} aria-hidden />
          </div>
          <div className="flex-1">
            <p className="text-[11px] font-bold uppercase tracking-wide text-[var(--color-accent)]">
              {t("Prochain succès à débloquer", "Next achievement to unlock")}
            </p>
            <h3 className="text-base font-semibold text-[var(--color-text)]">{objText(nextSuccess.objective).label}</h3>
            <p className="text-sm text-[var(--color-text-muted)]">
              {formatNumber(nextSuccess.current, locale)} / {formatNumber(nextSuccess.target, locale)} {objText(nextSuccess.objective).unit}
            </p>
          </div>
          <div className="text-right">
            <strong className="block text-2xl font-bold text-[var(--color-accent)]">{nextSuccess.percent}%</strong>
            <span className="text-xs text-[var(--color-text-muted)]">{t("de la cible", "of target")}</span>
          </div>
        </div>
      )}

      <h2 className="mt-10 text-lg font-semibold text-[var(--color-text)]">{t("Objectifs du pilotage", "Steering objectives")}</h2>

      <div className="mt-5 flex flex-wrap items-end gap-3 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-card)] p-4">
        <label className="min-w-[160px] flex-1 text-xs">
          <span className="mb-1 block font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
            {t("Catégorie", "Category")}
          </span>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as PilotageCategory | "all")}
            className="w-full rounded-lg border border-[var(--color-border)] px-2.5 py-2 text-sm"
          >
            <option value="all">{t("Toutes les catégories", "All categories")}</option>
            {(Object.keys(CATEGORY_LABELS) as PilotageCategory[]).map((c) => (
              <option key={c} value={c}>
                {categoryLabel(c, lang)}
              </option>
            ))}
          </select>
        </label>
        <label className="min-w-[160px] flex-1 text-xs">
          <span className="mb-1 block font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
            {t("Statut", "Status")}
          </span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as VisiblePilotageStatus | "all")}
            className="w-full rounded-lg border border-[var(--color-border)] px-2.5 py-2 text-sm"
          >
            <option value="all">{t("Tous les statuts", "All statuses")}</option>
            {(Object.keys(VISIBLE_STATUS_LABELS) as VisiblePilotageStatus[]).map((s) => (
              <option key={s} value={s}>
                {visibleStatusLabel(s, lang)}
              </option>
            ))}
          </select>
        </label>
        <label className="min-w-[160px] flex-1 text-xs">
          <span className="mb-1 block font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
            {t("Responsable", "Owner")}
          </span>
          <select
            value={ownerFilter}
            onChange={(e) => setOwnerFilter(e.target.value as PilotageOwner | "all")}
            className="w-full rounded-lg border border-[var(--color-border)] px-2.5 py-2 text-sm"
          >
            <option value="all">{t("Tous les responsables", "All owners")}</option>
            {(Object.keys(OWNER_LABELS) as PilotageOwner[]).map((o) => (
              <option key={o} value={o}>
                {ownerLabel(o, lang)}
              </option>
            ))}
          </select>
        </label>
        <button
          onClick={() => {
            setCategoryFilter("all")
            setStatusFilter("all")
            setOwnerFilter("all")
          }}
          className="rounded-lg border border-[var(--color-border)] px-3 py-2 text-xs font-medium text-[var(--color-text)]"
        >
          {t("Réinitialiser", "Reset")}
        </button>
      </div>

      <p className="mt-3 text-xs text-[var(--color-text-muted)]">
        <strong className="text-[var(--color-text)]">{filtered.length}</strong>{" "}
        {lang === "en"
          ? filtered.length === 1
            ? "objective shown"
            : "objectives shown"
          : filtered.length > 1
            ? "objectifs affichés"
            : "objectif affiché"}
      </p>

      {filtered.length === 0 ? (
        <div className="mt-3 rounded-xl border border-dashed border-[var(--color-border)] p-10 text-center text-sm text-[var(--color-text-muted)]">
          {t("Aucun objectif ne correspond aux filtres sélectionnés.", "No objective matches the selected filters.")}
        </div>
      ) : (
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          {filtered.map(({ objective, current, target }) => (
            <AchievementCard
              key={objective.id}
              objective={objective}
              current={current}
              target={target}
              revision={revisionOf(objective.id)}
              agentList={
                objective.id === "agents_industrialises" && hasIndustrialisedColumn
                  ? { count: industrialisedCount, label: t("agents industrialisés", "industrialised agents"), onOpen: () => setIndustrialisedOpen(true) }
                  : undefined
              }
              onSave={(newCurrent, newTarget) => {
                setValue(objective.id, newCurrent)
                setTarget(objective.id, newTarget)
              }}
            />
          ))}
        </div>
      )}

      {unlockedItems.length > 0 && (
        <div className="mt-10">
          <h2 className="text-lg font-semibold text-[var(--color-text)]">{t("Succès débloqués", "Achievements unlocked")}</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {unlockedItems.map(({ objective, current, target }) => (
              <div
                key={objective.id}
                className="rounded-xl border border-[var(--color-success)]/25 bg-[var(--color-success)]/8 p-4"
              >
                <strong className="flex items-start gap-1.5 text-sm text-[var(--color-text)]">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-success)]" strokeWidth={2.5} aria-hidden />
                  {objText(objective).label}
                </strong>
                <span className="text-xs text-[var(--color-text-muted)]">
                  {formatNumber(current, locale)} / {formatNumber(target, locale)} {objText(objective).unit}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
