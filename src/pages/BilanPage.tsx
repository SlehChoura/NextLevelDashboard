import { useMemo, useState, type ReactNode } from "react"
import {
  ArrowRight,
  BookOpen,
  Bot,
  CalendarDays,
  Check,
  CheckCircle2,
  FileDown,
  GraduationCap,
  Hammer,
  Landmark,
  Megaphone,
  Play,
  Rocket,
  Trophy,
  type LucideIcon,
} from "lucide-react"
import { useReportStore } from "../store/reportStore"
import { usePilotageStore } from "../store/pilotageStore"
import { useActionsStore } from "../store/actionsStore"
import { useHistoryStore } from "../store/historyStore"
import { dashboardMetrics } from "../lib/dashboardMetrics"
import { averageOfNumeric, findCriterionByKeyword } from "../lib/criteria"
import { computeStatus, PILOTAGE_OBJECTIVES, progressPercent } from "../lib/pilotage"
import { agentPortfolio, countMakers } from "../lib/agentPortfolio"
import { COMMUNITY_DOCS } from "../lib/pitch"
import { INITIATIVES } from "../lib/initiatives"
import { bilanContent } from "../lib/bilan.en"
import { themeLabel } from "../lib/pitch.en"
import { THEME_ICONS } from "../components/pitch/themeIcons"
import { CountUp } from "../components/ui/CountUp"
import { LineConcept } from "../components/ui/LineConcept"
import { AgentConstellation } from "../components/story/AgentConstellation"
import { TrajectoryChart } from "../components/story/TrajectoryChart"
import { BilanStory } from "../components/bilan/BilanStory"
import { FinishLine } from "../components/bilan/FinishLine"
import { MissionsRanking } from "../components/bilan/MissionsRanking"
import { PeopleGrid } from "../components/bilan/PeopleGrid"
import { useI18n } from "../i18n"

/** Indicateurs proposés sur la courbe de l'année, le plus parlant d'abord. */
const TRAJECTORY_IDS = ["missions_avec_agents", "certifications_claude", "agents_industrialises", "agents_disponibles", "publication_ai_showcase", "licences_claude"]

const MILESTONE_ICONS: LucideIcon[] = [Hammer, GraduationCap, Megaphone, Rocket, Trophy]

function SectionTitle({ title, intro }: { title: string; intro?: string }) {
  return (
    <div className="mb-7">
      <h2 className="text-3xl font-semibold tracking-tight text-balance text-[var(--color-primary)] sm:text-4xl">{title}</h2>
      {intro && <p className="mt-2 max-w-3xl text-base text-[var(--color-text-muted)]">{intro}</p>}
    </div>
  )
}

function Facts({ items, dark = false }: { items: string[]; dark?: boolean }) {
  return (
    <ul className="space-y-2">
      {items.map((fact) => (
        <li key={fact} className={`flex gap-2 text-sm ${dark ? "text-white/85" : "text-[var(--color-text-muted)]"}`}>
          <CheckCircle2 className={`mt-0.5 h-4 w-4 shrink-0 ${dark ? "text-[var(--color-energy)]" : "text-[var(--color-success)]"}`} aria-hidden />
          {fact}
        </li>
      ))}
    </ul>
  )
}

/** Tuile d'un chantier : un chiffre en vedette, une phrase, puis un visuel propre au sujet. */
function Tile({ title, value, caption, dark = false, className = "", children }: { title: string; value: number; caption: string; dark?: boolean; className?: string; children: ReactNode }) {
  return (
    <article
      className={`print-break-avoid flex min-w-0 flex-col rounded-3xl p-6 sm:p-8 ${dark ? "print-exact text-white shadow-[var(--shadow-raised)]" : "border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-card)]"} ${className}`}
      style={dark ? { background: "var(--gradient-brand)" } : undefined}
    >
      <h3 className={`text-base font-semibold ${dark ? "text-white/80" : "text-[var(--color-accent)]"}`}>{title}</h3>
      <p className="mt-2 flex flex-wrap items-baseline gap-x-3">
        <span className={`text-6xl leading-none font-semibold tracking-tight tabular-nums ${dark ? "" : "text-[var(--color-primary)]"}`}>
          <CountUp value={value} />
        </span>
        <span className={`text-base font-medium ${dark ? "text-white" : "text-[var(--color-text)]"}`}>{caption}</span>
      </p>
      <div className="mt-6 flex flex-1 flex-col justify-between gap-6">{children}</div>
    </article>
  )
}

/**
 * Bilan de l'année 2026 de la communauté AI4CYB Makers, à partager avec la direction et le
 * management : la constellation des agents, la courbe de l'année, les réussites par chantier, les temps
 * forts, les objectifs et le cap 2027. Les chiffres viennent des données de l'application. La page
 * s'exporte en PDF et se raconte en plein écran (« Revivre 2026 »).
 */
export function BilanPage() {
  const report = useReportStore((s) => s.report)
  const values = usePilotageStore((s) => s.values)
  const targets = usePilotageStore((s) => s.targets)
  const actions = useActionsStore((s) => s.actions)
  const snapshots = useHistoryStore((s) => s.snapshots)
  const { t, lang, n: count, date, objective: objText } = useI18n()
  const { milestones, agenda, perspectives } = bilanContent(lang)
  const [trajectoryId, setTrajectoryId] = useState(TRAJECTORY_IDS[0])
  const [storyOpen, setStoryOpen] = useState(false)

  const metrics = dashboardMetrics(report)
  const agents = useMemo(() => agentPortfolio(report), [report])
  const makers = useMemo(() => countMakers(), [])
  const value = (id: string) => values[id] ?? PILOTAGE_OBJECTIVES.find((o) => o.id === id)?.defaultCurrent ?? 0
  const target = (id: string) => targets[id] ?? PILOTAGE_OBJECTIVES.find((o) => o.id === id)?.target ?? 0

  const objectives = PILOTAGE_OBJECTIVES.map((o) => {
    const current = value(o.id)
    const goal = target(o.id)
    return { objective: o, current, goal, reached: computeStatus(o, current, goal) === "unlocked", percent: progressPercent(o, current, goal) }
  })
  // Les succès d'abord, puis les objectifs ouverts du plus au moins avancé.
  const race = objectives.slice().sort((a, b) => Number(b.reached) - Number(a.reached) || b.percent - a.percent)
  const reachedCount = objectives.filter((o) => o.reached).length
  const doneActions = actions.filter((a) => a.status === "done").length

  const maturity = (axis: string) => {
    const criterion = findCriterionByKeyword(report.template, axis)
    const avg = criterion ? averageOfNumeric(report.rows, criterion.key) : null
    return avg === null ? 0 : Math.round(avg)
  }

  const industrialised = agents.filter((a) => a.industrialised)
  const used = agents.filter((a) => a.missions > 0)
  const seriesOf = (id: string) => snapshots.filter((s) => s.values[id] !== undefined).map((s) => ({ date: s.date, value: s.values[id] }))
  const trajectory = PILOTAGE_OBJECTIVES.find((o) => o.id === trajectoryId)!
  const trajectoryPoints = seriesOf(trajectoryId)
  const trajectoryFrom = trajectoryPoints[0]?.value ?? 0
  const trajectoryTo = trajectoryPoints.at(-1)?.value ?? 0
  const missionPoints = seriesOf("missions_avec_agents")
  const dayMonth = (iso: string) => date(iso, { day: "2-digit", month: "2-digit" })

  const heroStats = [
    { value: metrics.agents, label: t("agents développés", "agents developed") },
    { value: value("missions_avec_agents"), label: t("missions avec nos agents", "engagements with our agents") },
    { value: value("consultants_vibe_coding"), label: t("consultants formés", "consultants trained") },
    { value: makers, label: t("makers, les consultants derrière nos agents", "makers, the consultants behind our agents") },
    { value: reachedCount, label: t(`objectifs atteints sur ${objectives.length}`, `objectives achieved out of ${objectives.length}`) },
  ]

  return (
    <div className="print-page print-zoom-review mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
      {/* Ouverture : la promesse à gauche, la constellation de la communauté à droite. */}
      <section
        className="print-exact relative overflow-hidden rounded-[32px] text-white shadow-[var(--shadow-raised)]"
        style={{ background: "radial-gradient(110% 100% at 90% 0%, #4a21d0 0%, #2c1680 45%, #130835 100%)" }}
      >
        <div className="grid items-center gap-6 px-6 pt-10 pb-6 sm:px-10 lg:px-12 xl:grid-cols-[1fr_1.08fr] print:grid-cols-2">
          <div>
            <p className="anim-rise text-base font-semibold text-white/75">{t("Bilan 2026 de la communauté AI4CYB Makers", "2026 review of the AI4CYB Makers community")}</p>
            <h1 className="anim-rise mt-4 text-4xl leading-[1.08] font-semibold tracking-tight text-balance sm:text-[54px] print:text-3xl" style={{ ["--i" as string]: 1 }}>
              {t("L'année où nos agents IA sont passés ", "The year our AI agents went ")}
              <span className="text-[var(--color-energy)]">{t("de l'idée à la mission", "from idea to engagement")}</span>
            </h1>
            <p className="anim-rise mt-5 max-w-xl text-base text-white/80 sm:text-lg" style={{ ["--i" as string]: 2 }}>
              {t(
                "Des consultants formés, des agents industrialisés et utilisés chez nos clients, une gouvernance qui fait progresser chaque projet. Merci à toutes et à tous.",
                "Consultants trained, agents industrialised and used at our clients, and governance that moves every project forward. Thank you, everyone.",
              )}
            </p>
            <div className="no-print anim-rise mt-8 flex flex-wrap gap-3" style={{ ["--i" as string]: 3 }}>
              <button
                type="button"
                onClick={() => setStoryOpen(true)}
                className="inline-flex items-center gap-2 rounded-full bg-[var(--color-energy)] px-6 py-3 text-sm font-semibold text-[var(--color-primary-dark)] transition-transform duration-200 hover:-translate-y-0.5"
              >
                <Play className="h-4 w-4 fill-current" aria-hidden />
                {t("Revivre 2026 en plein écran", "Relive 2026 full screen")}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 rounded-full border border-white/35 px-6 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-white/10"
              >
                <FileDown className="h-4 w-4" aria-hidden />
                {t("Exporter en PDF", "Export to PDF")}
              </button>
            </div>
          </div>
          <AgentConstellation legend />
        </div>

        <dl className="grid grid-cols-2 border-t border-white/15 bg-white/[0.05] sm:grid-cols-3 sm:px-4 lg:grid-cols-5 lg:px-6 print:grid-cols-5">
          {heroStats.map((stat, i) => (
            <div key={stat.label} className="anim-rise flex flex-col-reverse justify-end px-6 py-5" style={{ ["--i" as string]: 3 + i }}>
              <dt className="mt-1 text-sm leading-snug text-white/75">{stat.label}</dt>
              <dd className="text-4xl font-semibold tracking-tight tabular-nums sm:text-5xl">
                <CountUp value={stat.value} />
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* La courbe de l'année */}
      {trajectoryPoints.length > 1 && (
        <section className="print-break-avoid mt-16">
          <SectionTitle
            title={
              trajectoryTo > trajectoryFrom
                ? t(`De ${trajectoryFrom} à ${trajectoryTo} en ${monthsBetween(trajectoryPoints)} mois`, `From ${trajectoryFrom} to ${trajectoryTo} in ${monthsBetween(trajectoryPoints)} months`)
                : objText(trajectory).label
            }
            intro={`${objText(trajectory).label}. ${t(
              `${trajectoryPoints.length} points de suivi depuis le ${dayMonth(trajectoryPoints[0].date)}.`,
              `${trajectoryPoints.length} progress reviews since ${dayMonth(trajectoryPoints[0].date)}.`,
            )}`}
          />
          <div className="rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-card)] sm:p-8">
            <div role="group" aria-label={t("Indicateur affiché", "Indicator shown")} className="no-print mb-5 flex flex-wrap gap-2">
              {TRAJECTORY_IDS.map((id) => {
                const objective = PILOTAGE_OBJECTIVES.find((o) => o.id === id)!
                const active = id === trajectoryId
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setTrajectoryId(id)}
                    className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors duration-200 ${active ? "bg-[var(--color-primary)] text-white" : "bg-[var(--color-accent-soft)] text-[var(--color-accent)] hover:bg-[var(--color-accent)]/20"}`}
                  >
                    {trajectoryLabel(id, t) ?? objText(objective).label}
                  </button>
                )
              })}
            </div>
            <TrajectoryChart key={trajectoryId} points={trajectoryPoints} target={target(trajectoryId)} label={objText(trajectory).label} unit={objText(trajectory).unit} height={330} />
          </div>
        </section>
      )}

      {/* Six chantiers */}
      <section className="mt-16 print-break-before">
        <SectionTitle title={t("Ce que la communauté a construit", "What the community has built")} intro={t("Six chantiers menés de front, du premier cours de vibe coding à l'usage chez nos clients.", "Six workstreams run in parallel, from the first vibe coding class to use at our clients.")} />
        <div className="grid gap-5 lg:grid-cols-12 print:grid-cols-12">
          <Tile
            className="lg:col-span-7 print:col-span-7"
            title={t("Utilisation en mission", "Use in engagements")}
            value={value("missions_avec_agents")}
            caption={t(`missions avec nos agents, pour une cible de ${target("missions_avec_agents")}`, `engagements with our agents, against a target of ${target("missions_avec_agents")}`)}
          >
            <MissionsRanking agents={used} />
            <Facts
              items={[
                t(`${used.length} agents déjà utilisés en mission, ${metrics.ready} utilisables dès maintenant`, `${used.length} agents already used in engagements, ${metrics.ready} usable right now`),
                t(`${metrics.propale} agents avec une proposition commerciale type`, `${metrics.propale} agents with a standard proposal`),
              ]}
            />
          </Tile>

          <Tile
            dark
            className="lg:col-span-5 print:col-span-5"
            title={t("Formation", "Training")}
            value={value("consultants_vibe_coding")}
            caption={t("consultants formés au vibe coding", "consultants trained in vibe coding")}
          >
            <PeopleGrid value={value("consultants_vibe_coding")} target={target("consultants_vibe_coding")} columns={25} />
            <Facts
              dark
              items={[
                t(`${value("certifications_claude")} certifications Claude obtenues, pour une cible de ${target("certifications_claude")}`, `${value("certifications_claude")} Claude certifications obtained, against a target of ${target("certifications_claude")}`),
                t(
                  `${value("bt_academy_transformees")} BT Academies sur ${target("bt_academy_transformees")} transformées par l'IA, et une Cyber Academy qui l'intègre`,
                  `${value("bt_academy_transformees")} of ${target("bt_academy_transformees")} BT Academies transformed by AI, and a Cyber Academy that includes it`,
                ),
              ]}
            />
          </Tile>

          <Tile className="lg:col-span-5 print:col-span-5" title={t("Développement d'agents", "Agent development")} value={metrics.agents} caption={t("agents développés par la communauté", "agents developed by the community")}>
            <ul className="flex flex-wrap gap-2">
              {agents.map((a) => {
                const Icon = THEME_ICONS[a.theme] ?? Bot
                return (
                  <li key={a.id} className="flex max-w-full items-center gap-1.5 rounded-full bg-[var(--color-accent-soft)] py-1.5 pr-3 pl-2 text-xs font-medium text-[var(--color-primary)]" title={themeLabel(a.theme, lang)}>
                    <Icon className="h-3.5 w-3.5 shrink-0 text-[var(--color-accent)]" aria-hidden />
                    <span className="truncate">{a.name}</span>
                  </li>
                )
              })}
            </ul>
            <Facts
              items={[
                t(`${value("licences_claude")} makers équipés de Claude Code`, `${value("licences_claude")} makers equipped with Claude Code`),
                t(`${value("demo_ai_showcase")} agents dotés d'un mode démo`, `${value("demo_ai_showcase")} agents with a demo mode`),
                `${count(INITIATIVES.length, ["nouvelle initiative", "nouvelles initiatives"], ["new initiative", "new initiatives"])} ${t("portées par la communauté", "driven by the community")}`,
              ]}
            />
          </Tile>

          <Tile
            className="lg:col-span-7 print:col-span-7"
            title="Industrialisation"
            value={value("agents_industrialises")}
            caption={t(`agents industrialisés, pour un objectif de ${target("agents_industrialises")}`, `industrialised agents, against an objective of ${target("agents_industrialises")}`)}
          >
            <div>
              <ul className="flex flex-wrap gap-2" aria-label={t(`${industrialised.length} agents industrialisés sur ${agents.length}`, `${industrialised.length} industrialised agents out of ${agents.length}`)}>
                {agents
                  .slice()
                  .sort((a, b) => Number(b.industrialised) - Number(a.industrialised))
                  .map((a) => (
                    <li
                      key={a.id}
                      title={a.name}
                      className={`print-exact flex h-11 w-11 items-center justify-center rounded-xl ${a.industrialised ? "bg-[var(--color-success)] text-white" : "border-2 border-dashed border-[var(--color-border)] text-[var(--color-text-muted)]"}`}
                    >
                      {a.industrialised ? <Check className="h-5 w-5" strokeWidth={3} aria-label={a.name} /> : <Hammer className="h-4 w-4" aria-label={t(`${a.name}, en cours`, `${a.name}, in progress`)} />}
                    </li>
                  ))}
              </ul>
              <p className="mt-6 text-sm font-semibold text-[var(--color-text)]">{t("Cinq critères suivis pour chaque agent", "Five criteria tracked for every agent")}</p>
              <ol className="mt-3 grid gap-2.5 sm:grid-cols-5 print:grid-cols-5">
                {[
                  t("Déployable chez le client", "Deployable at the client"),
                  t("Publié sur Parallax", "Published on Parallax"),
                  t("Visible sur AI Showcase", "Visible on AI Showcase"),
                  t("Mode démo et guide", "Demo mode and guide"),
                  t("Proposition type", "Standard proposal"),
                ].map((step, i) => (
                  <li key={step} className="print-exact rounded-2xl bg-[var(--color-accent-soft)] p-3 text-xs leading-snug font-medium text-[var(--color-primary)]">
                    <span className="mb-1.5 block text-base font-semibold text-[var(--color-accent)]" aria-hidden>
                      {i + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>
            <Facts
              items={[
                t(`${value("publication_ai_showcase")} agents publiés sur AI Showcase`, `${value("publication_ai_showcase")} agents published on AI Showcase`),
                t(`Chaîne CI/CD disponible à ${value("disponibilite_cicd")} %, avec déploiement via Parallax`, `CI/CD pipeline ${value("disponibilite_cicd")}% available, with deployment via Parallax`),
              ]}
            />
          </Tile>

          <Tile className="lg:col-span-6 print:col-span-6" title="Documentation" value={COMMUNITY_DOCS.length} caption={t("guides pour accompagner chaque maker", "guides to support every maker")}>
            <div className="space-y-4">
              <Meter icon={BookOpen} label={t("Chaîne CI/CD documentée", "CI/CD pipeline documented")} value={value("description_cicd")} />
              <Meter icon={Bot} label={t("Documentation des agents, en moyenne", "Agent documentation, on average")} value={maturity("documentation")} />
              <Meter icon={GraduationCap} label={t("Supports de formation des agents, en moyenne", "Agent training material, on average")} value={maturity("formation")} />
              <Meter icon={Landmark} label={t("Guidelines de secure vibe coding", "Secure vibe coding guidelines")} value={value("guidelines_cicd")} />
            </div>
          </Tile>

          <Tile className="lg:col-span-6 print:col-span-6" title={t("Gouvernance", "Governance")} value={actions.length} caption={t("actions pilotées, chacune avec un porteur", "actions steered, each with an owner")}>
            <div>
              <div className="flex h-5 gap-[2px] overflow-hidden rounded-lg" role="img" aria-label={t(`${doneActions} actions terminées sur ${actions.length}`, `${doneActions} actions done out of ${actions.length}`)}>
                <span className="print-exact anim-bar h-full bg-[var(--color-success)]" style={{ width: `${(doneActions / Math.max(1, actions.length)) * 100}%` }} />
                <span className="print-exact h-full flex-1 bg-[var(--color-accent-soft)]" />
              </div>
              <p className="mt-2 flex justify-between text-sm">
                <span className="font-semibold text-[var(--color-success)]">{t(`${doneActions} terminées`, `${doneActions} done`)}</span>
                <span className="text-[var(--color-text-muted)]">{t(`${actions.length - doneActions} ouvertes`, `${actions.length - doneActions} open`)}</span>
              </p>
            </div>
            <Facts
              items={[
                t(`${PILOTAGE_OBJECTIVES.length} indicateurs suivis dans un pilotage partagé`, `${PILOTAGE_OBJECTIVES.length} indicators tracked through shared steering`),
                snapshots[0]
                  ? t(`${snapshots.length} points de suivi depuis le ${dayMonth(snapshots[0].date)}`, `${snapshots.length} progress reviews since ${dayMonth(snapshots[0].date)}`)
                  : t(`${snapshots.length} points de suivi`, `${snapshots.length} progress reviews`),
                t("Un dashboard et une synthèse prête pour chaque comité", "A dashboard and a summary ready for every committee"),
              ]}
            />
          </Tile>
        </div>
      </section>

      {/* Temps forts */}
      <section className="mt-16">
        <SectionTitle title={t("Sept mois, cinq temps forts", "Seven months, five highlights")} />
        <ol className="relative">
          {milestones.map((m, i) => {
            const Icon = MILESTONE_ICONS[i] ?? Trophy
            const final = i === milestones.length - 1
            return (
              <li key={m.period} className="print-break-avoid relative grid grid-cols-[48px_minmax(0,1fr)] gap-x-5 pb-9 last:pb-0 md:grid-cols-[168px_48px_minmax(0,1fr)] print:grid-cols-[168px_48px_minmax(0,1fr)]">
                {!final && <span className="print-exact absolute top-12 bottom-0 left-[23px] w-0.5 bg-[var(--color-accent)]/30 md:left-[211px] print:left-[211px]" aria-hidden />}
                <p className="hidden pt-2.5 text-right text-lg font-semibold text-[var(--color-accent)] md:block print:block">{m.period}</p>
                <span className={`print-exact relative flex h-12 w-12 items-center justify-center rounded-full ring-4 ring-[var(--color-bg)] ${final ? "bg-[var(--color-energy)] text-[var(--color-primary)]" : "bg-[var(--color-accent)] text-white"}`}>
                  <Icon className="h-5 w-5" strokeWidth={2} aria-hidden />
                </span>
                <div className="min-w-0 pt-1.5">
                  <p className="text-sm font-semibold text-[var(--color-accent)] md:hidden print:hidden">{m.period}</p>
                  <h3 className="text-2xl font-semibold text-[var(--color-text)]">{m.title}</h3>
                  <ul className="mt-3 grid gap-x-8 gap-y-2 lg:grid-cols-2 print:grid-cols-2">
                    {m.items.map((item) => (
                      <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-[var(--color-text-muted)]">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-accent)]" aria-hidden />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            )
          })}
        </ol>
      </section>

      {/* Ligne d'arrivée */}
      <section className="print-break-avoid mt-16">
        <SectionTitle
          title={t(`${reachedCount} objectifs sur ${objectives.length} ont franchi la ligne`, `${reachedCount} objectives out of ${objectives.length} crossed the line`)}
          intro={t("Le trait vertical marque la cible de l'année ; une barre qui le dépasse a fait mieux que prévu.", "The vertical mark is the year's target; a bar that passes it did better than planned.")}
        />
        <div className="rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-card)] sm:p-8">
          <FinishLine items={race} />
        </div>
      </section>

      {/* Cap 2027 */}
      <section className="mt-16">
        <SectionTitle title={t("Cap sur 2027", "Heading into 2027")} intro={t("Les premiers rendez-vous sont déjà pris.", "The first dates are already set.")} />
        <ol className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 print:grid-cols-4">
          {agenda.map((a) => (
            <li key={a.when} className="print-break-avoid rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-card)]">
              <p className="flex items-center gap-2 text-lg font-semibold text-[var(--color-accent)]">
                <CalendarDays className="h-5 w-5 shrink-0" strokeWidth={1.75} aria-hidden />
                {a.when}
              </p>
              <ul className="mt-4 space-y-2.5">
                {a.items.map((item) => (
                  <li key={item} className="text-sm leading-snug text-[var(--color-text)]">
                    {item}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
        <ul className="mt-6 grid gap-x-8 gap-y-3 lg:grid-cols-3 print:grid-cols-3">
          {perspectives.map((p) => (
            <li key={p} className="flex gap-3 text-sm leading-relaxed font-medium text-[var(--color-primary)]">
              <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-accent)]" aria-hidden />
              {p}
            </li>
          ))}
        </ul>
      </section>

      {/* Remerciements */}
      <section className="print-exact print-break-avoid relative mt-16 overflow-hidden rounded-[32px] px-8 py-14 text-white sm:px-14" style={{ background: "var(--gradient-brand)" }}>
        <LineConcept className="absolute inset-0 h-full w-full opacity-30" />
        <p className="relative max-w-3xl text-3xl leading-tight font-semibold tracking-tight text-balance sm:text-4xl">
          {t("Merci aux ", "Thank you to the ")}
          <span className="text-[var(--color-energy)]">
            {makers} makers
          </span>
          {t(
            ", aux formateurs et aux relais des BT qui ont fait de 2026 une réussite.",
            ", the trainers and the BT champions who made 2026 a success.",
          )}
        </p>
        <p className="relative mt-4 text-sm text-white/75">AI4CYB Makers · Wavestone {t("Cybersécurité", "Cybersecurity")}</p>
      </section>

      {storyOpen && (
        <BilanStory
          agents={agents}
          makers={makers}
          trained={{ value: value("consultants_vibe_coding"), target: target("consultants_vibe_coding"), certifications: value("certifications_claude") }}
          missions={{ value: value("missions_avec_agents"), target: target("missions_avec_agents") }}
          missionPoints={missionPoints}
          objectives={race}
          agenda={agenda}
          onClose={() => setStoryOpen(false)}
        />
      )}
    </div>
  )
}

/** Nom court d'un indicateur, pour les boutons de la courbe. */
function trajectoryLabel(id: string, t: (fr: string, en: string) => string): string | undefined {
  switch (id) {
    case "missions_avec_agents":
      return t("Missions", "Engagements")
    case "certifications_claude":
      return t("Certifications Claude", "Claude certifications")
    case "agents_industrialises":
      return t("Agents industrialisés", "Industrialised agents")
    case "agents_disponibles":
      return t("Agents disponibles", "Available agents")
    case "publication_ai_showcase":
      return "AI Showcase"
    case "licences_claude":
      return t("Licences Claude Code", "Claude Code licences")
    default:
      return undefined
  }
}

function monthsBetween(points: { date: string }[]): number {
  return Math.max(1, Math.round((Date.parse(points[points.length - 1].date) - Date.parse(points[0].date)) / (30.4 * 86_400_000)))
}

function Meter({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: number }) {
  const { percent } = useI18n()
  return (
    <div className="flex items-center gap-3">
      <Icon className="h-4 w-4 shrink-0 text-[var(--color-accent)]" strokeWidth={1.75} aria-hidden />
      <div className="min-w-0 flex-1">
        <div className="flex justify-between gap-3 text-sm">
          <span className="text-[var(--color-text)]">{label}</span>
          <span className="font-semibold text-[var(--color-primary)] tabular-nums">{percent(value)}</span>
        </div>
        <div className="mt-1 h-2 overflow-hidden rounded-full bg-[var(--color-accent-soft)]">
          <div className="print-exact anim-bar h-full rounded-full bg-[var(--color-accent)]" style={{ width: `${Math.min(100, value)}%` }} />
        </div>
      </div>
    </div>
  )
}
