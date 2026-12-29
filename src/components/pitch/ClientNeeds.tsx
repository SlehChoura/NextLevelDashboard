import { useMemo, useRef, useState } from "react"
import { ArrowRight, Check, PlayCircle } from "lucide-react"
import { useReportStore } from "../../store/reportStore"
import { agentPortfolio } from "../../lib/agentPortfolio"
import { pitchContent, themeLabel } from "../../lib/pitch.en"
import { useI18n } from "../../i18n"
import { AgentDetailDialog } from "../dashboard/AgentDetailDialog"
import type { DataRow } from "../../types"
import { AgentArt } from "./AgentArt"
import { THEME_ICONS } from "./themeIcons"

/**
 * Chapitre 1 : les questions que se pose le client. Un clic sur l'une d'elles montre l'agent qui y
 * répond, ce qu'il fait et ce que le client y gagne. Seuls les agents du dashboard utilisables en
 * mission sont proposés : on ne promet que ce qui existe.
 */
export function ClientNeeds() {
  const report = useReportStore((s) => s.report)
  const { t, n, lang } = useI18n()
  const [selected, setSelected] = useState(0)
  const [openRow, setOpenRow] = useState<DataRow | null>(null)
  const panel = useRef<HTMLDivElement>(null)

  const needs = useMemo(() => {
    const byCode = new Map(agentPortfolio(report).filter((a) => a.ready).map((a) => [a.id, a]))
    return pitchContent(lang).clientNeeds.flatMap((need) => {
      const agent = byCode.get(need.code)
      return agent ? [{ ...need, agent }] : []
    })
  }, [report, lang])
  if (needs.length === 0) return null

  const need = needs[Math.min(selected, needs.length - 1)]
  const { agent } = need

  function choose(i: number) {
    setSelected(i)
    // Sur mobile, la réponse est sous la liste : on y amène le lecteur.
    if (window.matchMedia?.("(max-width: 1023px)").matches) panel.current?.scrollIntoView({ behavior: "smooth", block: "center" })
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <ul className="divide-y divide-[var(--color-border)] self-center">
        {needs.map((item, i) => {
          const active = item === need
          const Icon = THEME_ICONS[item.agent.theme] ?? Check
          return (
            <li key={item.code}>
              <button
                type="button"
                onClick={() => choose(i)}
                aria-pressed={active}
                className={`group flex w-full items-center gap-4 rounded-2xl px-4 py-3.5 text-left transition-colors duration-200 ${active ? "bg-[var(--color-primary)] text-white" : "text-[var(--color-text)] hover:bg-[var(--color-accent-soft)]"}`}
              >
                <Icon className={`h-5 w-5 shrink-0 ${active ? "text-[var(--color-energy)]" : "text-[var(--color-accent)]"}`} strokeWidth={1.75} aria-hidden />
                <span className="flex-1 text-base leading-snug font-medium">{item.question}</span>
                <ArrowRight className={`h-4 w-4 shrink-0 transition-transform duration-200 ${active ? "text-[var(--color-energy)]" : "text-[var(--color-text-muted)] group-hover:translate-x-1"}`} aria-hidden />
              </button>
            </li>
          )
        })}
      </ul>

      <div ref={panel} className="print-exact relative flex min-h-[440px] flex-col overflow-hidden rounded-3xl text-white shadow-[var(--shadow-raised)]" style={{ background: "radial-gradient(120% 100% at 90% 0%, #4a21d0 0%, #2c1680 50%, #130835 100%)" }} aria-live="polite">
        <div key={need.code} className="anim-rise flex flex-1 flex-col">
          <div className="group relative aspect-[440/170] overflow-hidden">
            <AgentArt theme={agent.theme} />
          </div>
          <div className="flex flex-1 flex-col justify-end p-7 sm:p-9">
            <p className="text-sm font-medium text-white/70">{themeLabel(agent.theme, lang)}</p>
            <h3 className="mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">{agent.name}</h3>
            <p className="mt-4 text-base leading-relaxed text-white/85">{need.answer}</p>
            <p className="mt-5 border-l-[3px] border-[var(--color-energy)] pl-4 text-lg leading-snug font-semibold">{need.gain}</p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              {agent.profile?.demoUrl && (
                <a href={agent.profile.demoUrl} target="_blank" rel="noopener noreferrer" className="no-print inline-flex items-center gap-2 rounded-full bg-[var(--color-energy)] px-5 py-2.5 text-sm font-semibold text-[var(--color-primary-dark)]">
                  <PlayCircle className="h-4 w-4" aria-hidden />
                  {t("Démo en direct", "Live demo")}
                </a>
              )}
              <button type="button" onClick={() => setOpenRow(agent.row)} className="no-print rounded-full border border-white/35 px-5 py-2.5 text-sm font-semibold transition-colors duration-200 hover:bg-white/10">
                {t("Voir la fiche", "View profile")}
              </button>
              {agent.missions > 0 && (
                <span className="text-sm text-white/75">
                  {n(agent.missions, ["mission réalisée", "missions réalisées"], ["engagement delivered", "engagements delivered"])}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
      <AgentDetailDialog row={openRow} template={report.template} onClose={() => setOpenRow(null)} />
    </div>
  )
}
