import { useMemo, useState } from "react"
import { ExternalLink, PlayCircle, Sparkles } from "lucide-react"
import { AgentArt } from "./AgentArt"
import { THEME_ICONS } from "./themeIcons"
import { useReportStore } from "../../store/reportStore"
import { AGENT_PROFILES, AI_SHOWCASE_CYBER_URL, agentDisplayName, findAgentProfile, type AgentProfile } from "../../lib/agentProfiles"
import { AGENT_THEMES } from "../../lib/pitch"
import { themeLabel } from "../../lib/pitch.en"
import { localizeProfile } from "../../lib/agentProfiles.en"
import { useI18n } from "../../i18n"
import { findCriterionByKeyword, formatCellValue, getOption } from "../../lib/criteria"
import { isClientReadyStatus } from "../../lib/fixedFormatImport"
import { AgentDetailDialog } from "../dashboard/AgentDetailDialog"
import { Badge } from "../common/Badge"
import type { DataRow } from "../../types"

interface ShowcaseAgent {
  profile: AgentProfile
  name: string
  theme: string
  row?: DataRow
  ready: boolean
  missions: number
}

const ALL = "Tous"

/**
 * Chapitre 5 : les agents publiés sur AI Showcase, avec leur statut et leur nombre de missions
 * tirés du dashboard, et les liens pour les montrer en direct. Les agents encore en préparation
 * peuvent être affichés à la demande.
 */
export function AgentsShowcase() {
  const report = useReportStore((s) => s.report)
  const [theme, setTheme] = useState(ALL)
  const [showUpcoming, setShowUpcoming] = useState(false)
  const [selected, setSelected] = useState<DataRow | null>(null)
  const { t, lang, n } = useI18n()

  const { template } = report
  const statusCriterion = template.criteria.find((c) => c.key === template.statusKey)
  const missionsCriterion = findCriterionByKeyword(template, "mission")

  const agents = useMemo<ShowcaseAgent[]>(() => {
    const rowByProfile = new Map<AgentProfile, DataRow>()
    for (const row of report.rows) {
      const profile = findAgentProfile(String(row.label ?? ""))
      if (profile && !rowByProfile.has(profile)) rowByProfile.set(profile, row)
    }
    return AGENT_PROFILES.map((profile) => {
      const row = rowByProfile.get(profile)
      const status = row && statusCriterion ? String(row[statusCriterion.key] ?? "") : ""
      const missions = row && missionsCriterion ? Number(row[missionsCriterion.key]) : 0
      return {
        profile,
        name: agentDisplayName(profile, String(row?.label ?? profile.code)),
        theme: AGENT_THEMES[profile.code] ?? "Autres",
        row,
        ready: isClientReadyStatus(status),
        missions: Number.isFinite(missions) ? missions : 0,
      }
    })
      // Les plus éprouvés d'abord : utilisables en mission, puis par nombre de missions.
      .sort((a, b) => Number(b.ready) - Number(a.ready) || b.missions - a.missions)
  }, [report.rows, statusCriterion, missionsCriterion])

  const visible = agents.filter((a) => showUpcoming || a.profile.showcaseName)
  const themes = [ALL, ...Array.from(new Set(visible.map((a) => a.theme)))]
  const shown = visible.filter((a) => theme === ALL || a.theme === theme)

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label={t("Thèmes", "Themes")} className="flex flex-wrap gap-1.5">
          {themes.map((th) => (
            <button
              key={th}
              type="button"
              role="tab"
              aria-selected={th === theme}
              onClick={() => setTheme(th)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors duration-200 ${
                th === theme
                  ? "bg-[var(--color-primary)] text-white"
                  : "border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] hover:border-[var(--color-accent)]/50"
              }`}
            >
              {th !== ALL && (() => {
                const Icon = THEME_ICONS[th]
                return Icon ? <Icon className="h-3.5 w-3.5" aria-hidden /> : null
              })()}
              {th === ALL ? t("Tous", "All") : themeLabel(th, lang)}
            </button>
          ))}
        </div>
        <div className="no-print flex flex-wrap items-center gap-4 text-xs">
          <label className="flex items-center gap-2 text-[var(--color-text)]">
            <input type="checkbox" checked={showUpcoming} onChange={(e) => setShowUpcoming(e.target.checked)} />
            {t("Afficher les agents en préparation", "Show agents in preparation")}
          </label>
          <a
            href={AI_SHOWCASE_CYBER_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-[var(--color-accent)] hover:underline"
          >
            {t("Ouvrir AI Showcase Cyber", "Open AI Showcase Cyber")}
            <ExternalLink className="h-3.5 w-3.5" aria-hidden />
          </a>
        </div>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {shown.map((agent, i) => {
          const status = agent.row && statusCriterion ? agent.row[statusCriterion.key] : null
          const option = statusCriterion ? getOption(statusCriterion, status) : undefined
          const ThemeIcon = THEME_ICONS[agent.theme] ?? Sparkles
          const profile = localizeProfile(agent.profile, lang)
          return (
            <article
              key={agent.profile.code}
              className="anim-rise group flex flex-col rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-card)] transition-all duration-300 hover:-translate-y-1 hover:border-[var(--color-accent)]/40 hover:shadow-[var(--shadow-raised)]"
              style={{ ["--i" as string]: i }}
            >
              <div className="relative h-40 overflow-hidden rounded-t-[var(--radius-card)] text-white" style={{ background: "var(--gradient-brand)" }}>
                <AgentArt theme={agent.theme} />
                <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-primary)] via-[var(--color-primary)]/40 to-transparent" aria-hidden />
                <span className="absolute top-4 left-5 inline-flex items-center gap-1.5 rounded-full bg-white/12 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/90 backdrop-blur-sm">
                  <ThemeIcon className="h-3.5 w-3.5 text-[var(--color-energy)]" aria-hidden />
                  {themeLabel(agent.theme, lang)}
                </span>
                <div className="absolute right-5 bottom-4 left-5">
                  <h3 className="text-xl leading-tight font-semibold">{agent.name}</h3>
                  {profile.formerName && (
                    <p className="text-[11px] text-white/70">{t(`anciennement ${profile.formerName}`, `formerly ${profile.formerName}`)}</p>
                  )}
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {profile.tags.map((tag) => (
                      <span key={tag} className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] text-white/90">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <div className="flex flex-wrap items-center gap-2">
                  {statusCriterion && status ? (
                    <Badge label={formatCellValue(statusCriterion, status, lang)} color={option?.color ?? "neutral"} />
                  ) : null}
                  {agent.missions > 0 && (
                    <span className="text-xs font-semibold text-[var(--color-primary)]">
                      {n(agent.missions, ["mission", "missions"], ["engagement", "engagements"])}
                    </span>
                  )}
                </div>
                <p className="mt-3 line-clamp-4 text-sm text-[var(--color-text-muted)]">{profile.description}</p>

                <div className="no-print mt-auto flex flex-wrap gap-2 pt-4">
                  {agent.row && (
                    <button
                      type="button"
                      onClick={() => setSelected(agent.row ?? null)}
                      className="rounded-full border border-[var(--color-border)] px-3.5 py-1.5 text-xs font-semibold text-[var(--color-text)] transition-colors duration-200 hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]"
                    >
                      {t("Voir la fiche", "View profile")}
                    </button>
                  )}
                  {agent.profile.demoUrl ? (
                    <a
                      href={agent.profile.demoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-accent)] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors duration-200 hover:bg-[var(--color-accent-dark)]"
                    >
                      <PlayCircle className="h-3.5 w-3.5" aria-hidden />
                      {t("Démo en direct", "Live demo")}
                    </a>
                  ) : agent.profile.showcaseName ? (
                    <a
                      href={AI_SHOWCASE_CYBER_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-accent-soft)] px-3.5 py-1.5 text-xs font-semibold text-[var(--color-accent)] transition-colors duration-200 hover:bg-[var(--color-accent)] hover:text-white"
                    >
                      <PlayCircle className="h-3.5 w-3.5" aria-hidden />
                      {t("Démo sur AI Showcase", "Demo on AI Showcase")}
                    </a>
                  ) : null}
                </div>
              </div>
            </article>
          )
        })}
      </div>

      <AgentDetailDialog row={selected} template={template} onClose={() => setSelected(null)} />
    </div>
  )
}
