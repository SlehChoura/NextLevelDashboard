import { useMemo, type ReactNode } from "react"
import {
  ArrowRight,
  BookOpen,
  Bot,
  Briefcase,
  CheckCircle2,
  Compass,
  Factory,
  FileDown,
  GraduationCap,
  Heart,
  Landmark,
  Medal,
  Sparkles,
  Trophy,
  type LucideIcon,
} from "lucide-react"
import { useReportStore } from "../store/reportStore"
import { usePilotageStore } from "../store/pilotageStore"
import { useActionsStore } from "../store/actionsStore"
import { useHistoryStore } from "../store/historyStore"
import { dashboardMetrics } from "../lib/dashboardMetrics"
import { averageOfNumeric, findCriterionByKeyword } from "../lib/criteria"
import { computeStatus, PILOTAGE_OBJECTIVES, progressPercent, CATEGORY_LABELS } from "../lib/pilotage"
import { AGENT_PROFILES, findAgentProfile } from "../lib/agentProfiles"
import { COMMUNITY_DOCS } from "../lib/pitch"
import { INITIATIVES } from "../lib/initiatives"
import { MILESTONES_2026, PERSPECTIVES_2027 } from "../lib/bilan"
import { CountUp } from "../components/ui/CountUp"
import { LineConcept } from "../components/ui/LineConcept"
import { Sparkline } from "../components/ui/Sparkline"
import { plural } from "../lib/plural"

/** Personnes distinctes citées comme porteurs ou membres d'équipe des agents (rôles retirés). */
function countContributors(): number {
  const names = new Set<string>()
  for (const p of AGENT_PROFILES) {
    for (const raw of [p.owner, ...p.team]) {
      const name = raw.replace(/\(.*?\)/g, "").trim().toLowerCase()
      if (name) names.add(name.normalize("NFD").replace(/[̀-ͯ]/g, ""))
    }
  }
  return names.size
}

function SectionTitle({ eyebrow, title, intro }: { eyebrow: string; title: string; intro?: string }) {
  return (
    <div className="mb-6">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-accent)]">{eyebrow}</p>
      <h2 className="mt-1 text-2xl font-semibold text-[var(--color-text)] sm:text-3xl">{title}</h2>
      {intro && <p className="mt-1 max-w-3xl text-sm text-[var(--color-text-muted)] sm:text-base">{intro}</p>}
    </div>
  )
}

interface Chantier {
  icon: LucideIcon
  title: string
  value: number
  suffix?: string
  caption: string
  facts: ReactNode[]
}

/**
 * Bilan de l'année 2026 de la communauté AI4CYB Makers, à partager avec la direction et le
 * management : chiffres de l'année (données de l'application), temps forts, réussites par chantier,
 * progression depuis le premier point de suivi, palmarès des agents et cap 2027. Exportable en PDF.
 */
export function BilanPage() {
  const report = useReportStore((s) => s.report)
  const values = usePilotageStore((s) => s.values)
  const targets = usePilotageStore((s) => s.targets)
  const actions = useActionsStore((s) => s.actions)
  const snapshots = useHistoryStore((s) => s.snapshots)

  const metrics = dashboardMetrics(report)
  const value = (id: string) => values[id] ?? PILOTAGE_OBJECTIVES.find((o) => o.id === id)?.defaultCurrent ?? 0
  const target = (id: string) => targets[id] ?? PILOTAGE_OBJECTIVES.find((o) => o.id === id)?.target ?? 0

  const objectives = PILOTAGE_OBJECTIVES.map((o) => {
    const current = value(o.id)
    const goal = target(o.id)
    return { objective: o, current, goal, reached: computeStatus(o, current, goal) === "unlocked", percent: progressPercent(o, current, goal) }
  })
  const reachedCount = objectives.filter((o) => o.reached).length
  const doneActions = actions.filter((a) => a.status === "done").length
  const contributors = useMemo(() => countContributors(), [])

  const maturity = (axis: string) => {
    const criterion = findCriterionByKeyword(report.template, axis)
    const avg = criterion ? averageOfNumeric(report.rows, criterion.key) : null
    return avg === null ? 0 : Math.round(avg)
  }

  // Missions par agent (dashboard), pour le palmarès.
  const missionsCriterion = findCriterionByKeyword(report.template, "mission")
  const ranking = report.rows
    .map((row) => {
      const profile = findAgentProfile(String(row.label ?? ""))
      const n = missionsCriterion ? Number(row[missionsCriterion.key]) : 0
      return { name: profile?.showcaseName ?? String(row.label ?? ""), missions: Number.isFinite(n) ? n : 0 }
    })
    .filter((r) => r.missions > 0)
    .sort((a, b) => b.missions - a.missions)
  const topMissions = ranking[0]?.missions ?? 1

  // Progression depuis le premier point de suivi.
  const firstDate = snapshots[0]?.date
  const progressionIds = ["agents_disponibles", "agents_industrialises", "missions_avec_agents", "publication_ai_showcase", "licences_claude", "demo_ai_showcase"]
  const progression = progressionIds.map((id) => {
    const objective = PILOTAGE_OBJECTIVES.find((o) => o.id === id)!
    const points = snapshots.filter((s) => s.values[id] !== undefined).map((s) => ({ date: s.date, value: s.values[id] }))
    const from = points[0]?.value ?? 0
    const to = value(id)
    return { objective, points, from, to, since: points[0]?.date }
  })

  const chantiers: Chantier[] = [
    {
      icon: GraduationCap,
      title: "Formation",
      value: value("consultants_vibe_coding"),
      caption: `consultants formés au vibe coding (cible ${target("consultants_vibe_coding")})`,
      facts: [
        `${value("certifications_claude")} certifications Claude obtenues (cible ${target("certifications_claude")})`,
        `${value("bt_academy_transformees")} BT Academies transformées par l'IA sur ${target("bt_academy_transformees")}, et une Cyber Academy qui intègre l'IA`,
        `Formation des agents à ${maturity("formation")} % de maturité en moyenne`,
      ],
    },
    {
      icon: Bot,
      title: "Développement d'agents",
      value: metrics.agents,
      caption: "agents développés par la communauté",
      facts: [
        `${value("licences_claude")} makers équipés de Claude Code`,
        `${value("demo_ai_showcase")} agents dotés d'un mode démo`,
        `${plural(INITIATIVES.length, "nouvelle initiative", "nouvelles initiatives")} déjà en préparation`,
      ],
    },
    {
      icon: BookOpen,
      title: "Documentation",
      value: COMMUNITY_DOCS.length,
      caption: "guides pour accompagner chaque maker",
      facts: [
        `Chaîne CI/CD documentée à ${value("description_cicd")} %, avec son guide d'utilisation`,
        `Documentation des agents à ${maturity("documentation")} % de maturité en moyenne`,
        "Un site de la communauté, de l'installation du poste à l'agent en mission",
      ],
    },
    {
      icon: Landmark,
      title: "Gouvernance",
      value: PILOTAGE_OBJECTIVES.length,
      caption: "indicateurs suivis dans un pilotage partagé",
      facts: [
        `${actions.length} actions pilotées, dont ${doneActions} terminées`,
        firstDate ? `${snapshots.length} points de suivi depuis le ${firstDate.slice(8, 10)}/${firstDate.slice(5, 7)}` : `${snapshots.length} points de suivi`,
        "Un dashboard de gouvernance et une synthèse pour le comité",
      ],
    },
    {
      icon: Factory,
      title: "Industrialisation",
      value: value("agents_industrialises"),
      caption: `agents industrialisés (objectif ${target("agents_industrialises")})`,
      facts: [
        `${value("publication_ai_showcase")} agents publiés sur AI Showcase`,
        `Chaîne CI/CD disponible à ${value("disponibilite_cicd")} %, déploiement via Parallax`,
        "5 critères exigeants pour qu'un agent soit dit industrialisé",
      ],
    },
    {
      icon: Briefcase,
      title: "Utilisation en mission",
      value: value("missions_avec_agents"),
      caption: `missions utilisant nos agents (cible ${target("missions_avec_agents")})`,
      facts: [
        `${metrics.ready} agents utilisables en mission opérationnelle`,
        ranking[0] ? `${ranking[0].name} en tête, avec ${ranking[0].missions} missions` : "Des agents utilisés chez nos clients",
        `${metrics.propale} agents avec une proposition commerciale type`,
      ],
    },
  ]

  const heroStats = [
    { value: metrics.agents, label: "agents développés" },
    { value: value("missions_avec_agents"), label: "missions avec nos agents" },
    { value: value("consultants_vibe_coding"), label: "consultants formés" },
    { value: reachedCount, label: `objectifs atteints sur ${objectives.length}` },
  ]

  const openObjectives = objectives.filter((o) => !o.reached)

  return (
    <div className="print-page mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
      {/* Ouverture */}
      <section
        className="print-exact relative overflow-hidden rounded-[28px] px-6 py-12 text-white shadow-[var(--shadow-raised)] sm:px-10 lg:px-14 lg:py-16"
        style={{ background: "var(--gradient-brand)" }}
      >
        <LineConcept className="absolute inset-x-0 bottom-0 h-1/2 w-full opacity-35" />
        {/* Confettis : quelques éclats qui flottent autour du trophée. */}
        <div className="pointer-events-none absolute inset-0 no-print" aria-hidden>
          {Array.from({ length: 14 }, (_, i) => (
            <span
              key={i}
              className="bilan-confetti absolute block rounded-sm"
              style={{
                left: `${(i * 37) % 100}%`,
                top: `${(i * 53) % 90}%`,
                width: i % 3 === 0 ? 10 : 6,
                height: i % 3 === 0 ? 4 : 6,
                background: i % 2 === 0 ? "#04f06a" : "rgba(255,255,255,0.7)",
                animationDelay: `${(i % 7) * 0.6}s`,
              }}
            />
          ))}
        </div>
        <div className="relative flex flex-wrap items-start justify-between gap-6">
          <div className="max-w-3xl">
            <p className="anim-rise inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/85">
              <Sparkles className="h-3.5 w-3.5 text-[var(--color-energy)]" aria-hidden />
              Bilan 2026 · AI4CYB Makers
            </p>
            <h1 className="anim-rise mt-5 text-3xl leading-tight font-semibold sm:text-5xl" style={{ ["--i" as string]: 1 }}>
              2026, l'année où nos agents IA sont <span className="text-[var(--color-energy)]">passés de l'idée à la mission</span>.
            </h1>
            <p className="anim-rise mt-5 max-w-2xl text-base text-white/80 sm:text-lg" style={{ ["--i" as string]: 2 }}>
              Merci à toute la communauté : des consultants formés, des agents industrialisés et utilisés chez nos clients, une
              gouvernance qui fait progresser chaque projet.
            </p>
          </div>
          <div className="pitch-float flex h-24 w-24 shrink-0 items-center justify-center rounded-3xl bg-white/10 sm:h-28 sm:w-28">
            <Trophy className="h-12 w-12 text-[var(--color-energy)] sm:h-14 sm:w-14" strokeWidth={1.5} aria-hidden />
          </div>
        </div>

        <dl className="relative mt-10 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {heroStats.map((stat, i) => (
            <div
              key={stat.label}
              className="anim-rise flex flex-col-reverse rounded-2xl border border-white/15 bg-white/[0.08] px-5 py-5 backdrop-blur-sm"
              style={{ ["--i" as string]: 3 + i }}
            >
              <dt className="mt-1 text-sm text-white/75">{stat.label}</dt>
              <dd className="text-4xl font-semibold tabular-nums sm:text-5xl">
                <CountUp value={stat.value} />
              </dd>
            </div>
          ))}
        </dl>

        <button
          type="button"
          onClick={() => window.print()}
          className="no-print relative mt-8 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[var(--color-primary)] transition-transform duration-200 hover:-translate-y-0.5"
        >
          <FileDown className="h-4 w-4" aria-hidden />
          Exporter en PDF
        </button>
      </section>

      {/* Temps forts */}
      <section className="mt-14">
        <SectionTitle eyebrow="L'année en un coup d'œil" title="Les temps forts de 2026" intro="De la création des premiers agents aux objectifs atteints, cinq étapes qui ont structuré la communauté." />
        <ol className="relative grid gap-4 md:grid-cols-5 print:grid-cols-3">
          <span className="absolute top-5 right-[10%] left-[10%] hidden h-0.5 bg-gradient-to-r from-[var(--color-accent)]/20 via-[var(--color-accent)] to-[var(--color-energy)] md:block print:hidden" aria-hidden />
          {MILESTONES_2026.map((m, i) => (
            <li key={m.period} className="anim-rise print-break-avoid relative" style={{ ["--i" as string]: i }}>
              <span
                className={`relative z-10 mx-auto flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold ${
                  i === MILESTONES_2026.length - 1 ? "pitch-glow bg-[var(--color-energy)] text-[var(--color-primary)]" : "bg-[var(--color-accent)] text-white"
                }`}
              >
                {i === MILESTONES_2026.length - 1 ? <Trophy className="h-5 w-5" aria-hidden /> : i + 1}
              </span>
              <div className="mt-3 h-[calc(100%-3.25rem)] rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-card)]">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-accent)]">{m.period}</p>
                <h3 className="mt-1 text-base font-semibold text-[var(--color-text)]">{m.title}</h3>
                <ul className="mt-3 space-y-2">
                  {m.items.map((item) => (
                    <li key={item} className="flex gap-2 text-xs leading-relaxed text-[var(--color-text-muted)]">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-energy)]" aria-hidden />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Six chantiers */}
      <section className="mt-14 print-break-before">
        <SectionTitle eyebrow="Ce que la communauté a construit" title="Six chantiers, six réussites" />
        <div className="stagger grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {chantiers.map(({ icon: Icon, title, value: v, suffix, caption, facts }) => (
            <article
              key={title}
              className="print-break-avoid group relative overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-card)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-raised)]"
            >
              <Icon className="pointer-events-none absolute -right-6 -bottom-6 h-32 w-32 text-[var(--color-accent)]/[0.05]" strokeWidth={1} aria-hidden />
              <div className="flex items-center gap-3">
                <span className="print-exact flex h-11 w-11 items-center justify-center rounded-xl text-white" style={{ background: "var(--gradient-brand)" }}>
                  <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
                </span>
                <h3 className="text-sm font-semibold uppercase tracking-[0.08em] text-[var(--color-text-muted)]">{title}</h3>
              </div>
              <p className="mt-5 text-5xl leading-none font-semibold text-[var(--color-primary)] tabular-nums">
                <CountUp value={v} />
                {suffix}
              </p>
              <p className="mt-2 text-sm font-medium text-[var(--color-text)]">{caption}</p>
              <ul className="relative mt-4 space-y-2 border-t border-[var(--color-border)] pt-4">
                {facts.map((fact, i) => (
                  <li key={i} className="flex gap-2 text-sm text-[var(--color-text-muted)]">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-success)]" aria-hidden />
                    {fact}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      {/* Progression */}
      <section className="mt-14 print-break-avoid">
        <SectionTitle
          eyebrow="La trajectoire"
          title="Une progression continue"
          intro={firstDate ? `Évolution des principaux indicateurs depuis le premier point de suivi, le ${firstDate.slice(8, 10)}/${firstDate.slice(5, 7)}.` : undefined}
        />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {progression.map(({ objective, points, from, to, since }) => (
            <div key={objective.id} className="flex min-w-0 items-center gap-4 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-card)]">
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-[var(--color-text-muted)]" title={objective.label}>
                  {objective.label}
                </p>
                <p className="mt-1 flex items-baseline gap-2">
                  <span className="text-sm text-[var(--color-text-muted)] tabular-nums">{from}</span>
                  <ArrowRight className="h-3.5 w-3.5 self-center text-[var(--color-accent)]" aria-hidden />
                  <span className="text-3xl font-semibold text-[var(--color-primary)] tabular-nums">{to}</span>
                  {to > from && <span className="rounded-full bg-[var(--color-success)]/12 px-2 py-0.5 text-xs font-semibold text-[var(--color-success)]">+{to - from}</span>}
                </p>
                {since && since !== firstDate && (
                  <p className="mt-0.5 text-[11px] text-[var(--color-text-muted)]">suivi depuis le {since.slice(8, 10)}/{since.slice(5, 7)}</p>
                )}
              </div>
              <Sparkline points={points} width={110} height={44} label={objective.label} />
            </div>
          ))}
        </div>
      </section>

      <div className="mt-14 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        {/* Palmarès */}
        <section className="print-break-avoid flex flex-col rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-card)]">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-accent)]">
            <Medal className="h-4 w-4" aria-hidden />
            Le palmarès
          </p>
          <h2 className="mt-1 text-xl font-semibold text-[var(--color-text)]">Nos agents les plus utilisés en mission</h2>
          <ol className="mt-5 space-y-3">
            {ranking.slice(0, 8).map((r, i) => (
              <li key={r.name} className="grid grid-cols-[1.75rem_minmax(0,9rem)_1fr_2.5rem] items-center gap-3 text-sm">
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold ${
                    i === 0 ? "bg-[var(--color-energy)] text-[var(--color-primary)]" : i < 3 ? "bg-[var(--color-accent)] text-white" : "bg-[var(--color-accent-soft)] text-[var(--color-accent)]"
                  }`}
                >
                  {i + 1}
                </span>
                <span className="truncate font-medium text-[var(--color-text)]" title={r.name}>
                  {r.name}
                </span>
                <span className="h-3 overflow-hidden rounded-full bg-[var(--color-bg)]">
                  <span
                    className="print-exact anim-bar block h-full origin-left rounded-full"
                    style={{ width: `${(r.missions / topMissions) * 100}%`, background: "var(--gradient-brand)", animationDelay: `${i * 80}ms` }}
                  />
                </span>
                <span className="text-right font-semibold text-[var(--color-primary)] tabular-nums">{r.missions}</span>
              </li>
            ))}
          </ol>
          <div className="print-exact mt-auto grid grid-cols-2 gap-3 pt-6">
            <div className="rounded-2xl p-4 text-white" style={{ background: "var(--gradient-brand)" }}>
              <p className="text-3xl font-semibold tabular-nums">
                <CountUp value={metrics.missions} />
              </p>
              <p className="mt-1 text-xs text-white/75">missions réalisées avec nos agents</p>
            </div>
            <div className="rounded-2xl bg-[var(--color-accent-soft)] p-4">
              <p className="text-3xl font-semibold text-[var(--color-primary)] tabular-nums">
                <CountUp value={ranking.length} />
              </p>
              <p className="mt-1 text-xs text-[var(--color-text-muted)]">agents déjà utilisés en mission</p>
            </div>
          </div>
        </section>

        {/* Objectifs de l'année */}
        <section className="print-break-avoid rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-card)]">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-accent)]">
            <Trophy className="h-4 w-4" aria-hidden />
            Les objectifs de l'année
          </p>
          <h2 className="mt-1 text-xl font-semibold text-[var(--color-text)]">
            {reachedCount} succès débloqués sur {objectives.length}
          </h2>
          <ul className="mt-5 grid gap-2 sm:grid-cols-2">
            {objectives.map(({ objective, current, goal, reached, percent }) => (
              <li
                key={objective.id}
                className={`flex items-start gap-2.5 rounded-xl px-3 py-2.5 ${reached ? "bg-[var(--color-success)]/[0.08]" : "bg-[var(--color-bg)]"}`}
              >
                {reached ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-success)]" aria-hidden />
                ) : (
                  <span className="mt-0.5 flex h-4 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--color-warning)]/15 text-[9px] font-bold text-[var(--color-warning)]">
                    {Math.min(99, percent)}%
                  </span>
                )}
                <span className="min-w-0">
                  <span className="block text-xs leading-snug font-medium text-[var(--color-text)]">{objective.label}</span>
                  <span className="text-[11px] text-[var(--color-text-muted)]">
                    {CATEGORY_LABELS[objective.category]} · {current} / {goal} {objective.unit}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Cap 2027 */}
      <section className="mt-14 print-break-avoid">
        <SectionTitle eyebrow="La suite" title="Cap sur 2027" intro="Les objectifs encore ouverts et les chantiers déjà annoncés pour l'an prochain." />
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-card)]">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--color-text-muted)]">Objectifs à finaliser</p>
            <ul className="mt-4 space-y-4">
              {openObjectives.map(({ objective, current, goal, percent }) => (
                <li key={objective.id}>
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="font-medium text-[var(--color-text)]">{objective.label}</span>
                    <span className="shrink-0 text-xs text-[var(--color-text-muted)] tabular-nums">
                      {current} / {goal} {objective.unit}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[var(--color-bg)]">
                    <div className="print-exact anim-bar h-full origin-left rounded-full bg-[var(--color-warning)]" style={{ width: `${Math.max(4, Math.min(100, percent))}%` }} />
                  </div>
                </li>
              ))}
              {openObjectives.length === 0 && <li className="text-sm text-[var(--color-text-muted)]">Tous les objectifs de l'année sont atteints.</li>}
            </ul>
          </div>
          <div className="print-exact rounded-[var(--radius-card)] p-6 text-white shadow-[var(--shadow-card)]" style={{ background: "var(--color-primary)" }}>
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--color-energy)]">
              <Compass className="h-4 w-4" aria-hidden />
              Chantiers 2027
            </p>
            <ul className="mt-4 space-y-3">
              {PERSPECTIVES_2027.map((p) => (
                <li key={p} className="flex gap-3 text-sm text-white/90">
                  <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-energy)]" aria-hidden />
                  {p}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Remerciements */}
      <section
        className="print-exact print-break-avoid relative mt-14 overflow-hidden rounded-[28px] p-8 text-center text-white sm:p-12"
        style={{ background: "var(--gradient-brand)" }}
      >
        <LineConcept className="absolute inset-0 h-full w-full opacity-25" />
        <Heart className="relative mx-auto h-10 w-10 text-[var(--color-energy)]" strokeWidth={1.75} aria-hidden />
        <p className="relative mx-auto mt-4 max-w-3xl text-2xl leading-snug font-semibold sm:text-3xl">
          Merci aux <CountUp value={contributors} /> porteurs et membres des équipes d'agents, aux formateurs, aux relais des BT et à tous
          les makers qui ont fait de 2026 une réussite.
        </p>
        <p className="relative mt-3 text-sm text-white/75">AI4CYB Makers · Wavestone Cybersécurité</p>
      </section>
    </div>
  )
}
