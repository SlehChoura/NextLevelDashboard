import { ArrowRight, Factory, Medal } from "lucide-react"
import type { PortfolioAgent } from "../../lib/agentPortfolio"
import type { AgendaItem } from "../../lib/bilan"
import { themeLabel } from "../../lib/pitch.en"
import { useI18n } from "../../i18n"
import { StoryDeck, StoryTitle, type StorySlide } from "../story/StoryDeck"
import { AgentConstellation } from "../story/AgentConstellation"
import { TrajectoryChart, type TrajectoryPoint } from "../story/TrajectoryChart"
import { THEME_ICONS } from "../pitch/themeIcons"
import { CountUp } from "../ui/CountUp"
import { FinishLine, type FinishLineItem } from "./FinishLine"
import { PeopleGrid } from "./PeopleGrid"

const Green = ({ children }: { children: React.ReactNode }) => <span className="text-[var(--color-energy)]">{children}</span>

/** « Revivre 2026 » : l'année racontée en sept écrans, pour un comité ou un moment d'équipe. */
export function BilanStory({
  agents,
  makers,
  trained,
  missions,
  missionPoints,
  objectives,
  agenda,
  onClose,
}: {
  agents: PortfolioAgent[]
  makers: number
  trained: { value: number; target: number; certifications: number }
  missions: { value: number; target: number }
  missionPoints: TrajectoryPoint[]
  objectives: FinishLineItem[]
  agenda: AgendaItem[]
  onClose: () => void
}) {
  const { t, lang, n } = useI18n()
  const reached = objectives.filter((o) => o.reached).length
  const industrialised = agents.filter((a) => a.industrialised).length
  const themes = new Set(agents.map((a) => a.theme)).size
  const podium = agents.filter((a) => a.missions > 0).slice(0, 3)
  const podiumShare = Math.round((podium.reduce((s, a) => s + a.missions, 0) / Math.max(1, agents.reduce((s, a) => s + a.missions, 0))) * 100)
  const first = missionPoints[0]?.value ?? 0
  const growth = first > 0 ? missions.value / first : 0
  const times = growth.toLocaleString(lang === "en" ? "en-GB" : "fr-FR", { maximumFractionDigits: 1 })
  // Ordre d'un podium : deuxième, premier, troisième.
  const steps = [podium[1], podium[0], podium[2]].filter((a): a is PortfolioAgent => a !== undefined)

  const slides: StorySlide[] = [
    {
      id: "cover",
      title: t("Bilan 2026", "2026 review"),
      content: (
        <div className="grid items-center gap-8 lg:grid-cols-[1.05fr_1fr]">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-white/70">AI4CYB Makers</p>
            <p className="mt-3 text-7xl leading-none font-semibold tracking-tight sm:text-9xl">2026</p>
            <div className="mt-6">
              <StoryTitle sub={t(`${makers} makers, ${agents.length} agents, ${missions.value} missions : voici la constellation de la communauté.`, `${makers} makers, ${agents.length} agents, ${missions.value} engagements: this is the community's constellation.`)}>
                {t("L'année où nos agents sont passés ", "The year our agents went ")}
                <Green>{t("de l'idée à la mission", "from idea to engagement")}</Green>
              </StoryTitle>
            </div>
          </div>
          <AgentConstellation legend className="hidden sm:block" />
        </div>
      ),
    },
    {
      id: "training",
      title: t("Formation", "Training"),
      content: (
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <StoryTitle sub={t(`Et ${trained.certifications} certifications Claude obtenues dans l'année.`, `And ${trained.certifications} Claude certifications obtained during the year.`)}>
            <span className="block text-8xl sm:text-9xl">
              <CountUp value={trained.value} />
            </span>
            {t("consultants savent maintenant ", "consultants can now ")}
            <Green>{t("créer avec l'IA", "build with AI")}</Green>
          </StoryTitle>
          <PeopleGrid value={trained.value} target={trained.target} columns={25} />
        </div>
      ),
    },
    {
      id: "agents",
      title: t("Les agents", "The agents"),
      content: (
        <div>
          <StoryTitle sub={t(`${themes} sujets cyber couverts, de l'identité à la gestion de crise.`, `${themes} cyber topics covered, from identity to crisis management.`)}>
            {n(agents.length, ["agent", "agents"], ["agent", "agents"])}, <Green>{t(`dont ${industrialised} industrialisés`, `${industrialised} of them industrialised`)}</Green>
          </StoryTitle>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {agents.map((a, i) => {
              const Icon = THEME_ICONS[a.theme] ?? Factory
              return (
                <li key={a.id} className={`anim-rise flex items-center gap-3 rounded-2xl border px-4 py-3.5 ${a.industrialised ? "border-[var(--color-energy)]/50 bg-white/12" : "border-white/20 bg-white/5"}`} style={{ ["--i" as string]: i }}>
                  <Icon className={`h-6 w-6 shrink-0 ${a.industrialised ? "text-[var(--color-energy)]" : "text-white/60"}`} strokeWidth={1.6} aria-hidden />
                  <span className="min-w-0">
                    <span className="block truncate text-base font-semibold" title={a.name}>{a.name}</span>
                    <span className="block truncate text-xs text-white/65">{themeLabel(a.theme, lang)}</span>
                  </span>
                </li>
              )
            })}
          </ul>
          <p className="mt-4 flex items-center gap-2 text-sm text-white/70">
            <span className="h-3 w-3 rounded border border-[var(--color-energy)]/60 bg-white/12" aria-hidden /> {t("agent industrialisé", "industrialised agent")}
          </p>
        </div>
      ),
    },
    {
      id: "missions",
      title: t("Les missions", "The engagements"),
      content: (
        <div>
          <StoryTitle sub={t(`De ${first} missions au premier point de suivi à ${missions.value} fin décembre : la cible de ${missions.target} est dépassée.`, `From ${first} engagements at the first review to ${missions.value} at the end of December: the target of ${missions.target} has been exceeded.`)}>
            {growth > 1.2 ? (
              <>
                {t("Les missions avec nos agents ", "Engagements with our agents ")}
                <Green>{t(`multipliées par ${times}`, `multiplied by ${times}`)}</Green>
              </>
            ) : (
              <Green>{n(missions.value, ["mission avec nos agents", "missions avec nos agents"], ["engagement with our agents", "engagements with our agents"])}</Green>
            )}
          </StoryTitle>
          <div className="mt-8">
            <TrajectoryChart dark points={missionPoints} target={missions.target} label={t("Missions utilisant nos agents", "Engagements using our agents")} unit="missions" height={340} />
          </div>
        </div>
      ),
    },
    {
      id: "podium",
      title: t("Le podium", "The podium"),
      content: (
        <div>
          <StoryTitle sub={t(`À eux trois, ils portent ${podiumShare} % des missions de l'année.`, `Together, these three account for ${podiumShare}% of the year's engagements.`)}>
            {t("Nos agents ", "Our agents ")}
            <Green>{t("les plus demandés", "most in demand")}</Green>
          </StoryTitle>
          <ol className="mx-auto mt-10 grid max-w-4xl grid-cols-3 items-end gap-3 sm:gap-6">
            {steps.map((a) => {
              const rank = podium.indexOf(a)
              const Icon = THEME_ICONS[a.theme] ?? Medal
              return (
                <li key={a.id} className="anim-rise text-center" style={{ ["--i" as string]: 3 - rank }}>
                  <Icon className={`mx-auto h-9 w-9 sm:h-12 sm:w-12 ${rank === 0 ? "text-[var(--color-energy)]" : "text-white/75"}`} strokeWidth={1.4} aria-hidden />
                  <p className="mt-2 text-sm font-semibold sm:text-xl">{a.name}</p>
                  <div
                    className="mt-4 flex flex-col items-center justify-start rounded-t-2xl px-2 pt-5"
                    style={{
                      height: `${[230, 180, 140][rank]}px`,
                      background: rank === 0 ? "linear-gradient(180deg, #04f06a, rgba(4,240,106,0.12))" : "linear-gradient(180deg, rgba(255,255,255,0.28), rgba(255,255,255,0.04))",
                      color: rank === 0 ? "#130835" : "#ffffff",
                    }}
                  >
                    <span className="text-5xl leading-none font-semibold sm:text-7xl">{a.missions}</span>
                    <span className="mt-1 text-xs font-medium sm:text-sm">{t("missions", "engagements")}</span>
                  </div>
                </li>
              )
            })}
          </ol>
        </div>
      ),
    },
    {
      id: "objectives",
      title: t("La ligne d'arrivée", "The finish line"),
      content: (
        <div>
          <StoryTitle sub={t("Le trait blanc marque la cible fixée pour l'année.", "The white mark shows the target set for the year.")}>
            <Green>{t(`${reached} objectifs sur ${objectives.length}`, `${reached} objectives out of ${objectives.length}`)}</Green>
            {t(" ont franchi la ligne", " crossed the line")}
          </StoryTitle>
          <div className="mt-8">
            <FinishLine dark items={objectives} />
          </div>
        </div>
      ),
    },
    {
      id: "thanks",
      title: t("Merci, et cap sur 2027", "Thank you, and on to 2027"),
      content: (
        <div className="grid items-center gap-10 lg:grid-cols-[1.2fr_1fr]">
          <StoryTitle sub={t("Porteurs, développeurs, formateurs, relais des BT : ce bilan est le vôtre.", "Owners, developers, trainers, BT champions: this review is yours.")}>
            {t("Merci aux ", "Thank you to the ")}
            <Green>{makers} makers</Green>
            {t(" qui ont fait 2026", " who made 2026")}
          </StoryTitle>
          <div className="rounded-3xl border border-white/20 bg-white/8 p-6 sm:p-8">
            <p className="text-lg font-semibold">{t("Et dès janvier…", "And from January…")}</p>
            <ul className="mt-4 space-y-4">
              {agenda.map((a) => (
                <li key={a.when}>
                  <p className="text-sm font-semibold text-[var(--color-energy)]">{a.when}</p>
                  {a.items.map((item) => (
                    <p key={item} className="mt-1 flex gap-2 text-sm text-white/90">
                      <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-white/50" aria-hidden />
                      {item}
                    </p>
                  ))}
                </li>
              ))}
            </ul>
          </div>
        </div>
      ),
    },
  ]

  return <StoryDeck slides={slides} label={t("Revivre 2026, présentation plein écran", "Relive 2026, full-screen presentation")} onClose={onClose} />
}
