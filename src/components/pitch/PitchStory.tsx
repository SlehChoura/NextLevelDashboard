import { useMemo, type ReactNode } from "react"
import { BadgeCheck, CheckCircle2, Coins, GitBranch, Lock, PlayCircle, ShieldCheck, UserCheck, type LucideIcon } from "lucide-react"
import { useReportStore } from "../../store/reportStore"
import { usePilotageStore } from "../../store/pilotageStore"
import { agentPortfolio } from "../../lib/agentPortfolio"
import type { Principle } from "../../lib/pitch"
import { pitchContent, themeLabel } from "../../lib/pitch.en"
import { useI18n } from "../../i18n"
import { AgentConstellation } from "../story/AgentConstellation"
import { StoryDeck, StoryTitle, type StorySlide } from "../story/StoryDeck"
import { THEME_ICONS } from "./themeIcons"

const PRINCIPLE_ICONS: Record<Principle["icon"], LucideIcon> = { shield: ShieldCheck, user: UserCheck, badge: BadgeCheck, git: GitBranch, lock: Lock, coins: Coins }

/** Partie mise en valeur d'un titre ; `line` la met sur sa propre ligne, pour une coupe nette. */
const Green = ({ children, line = false }: { children: ReactNode; line?: boolean }) => <span className={`text-[var(--color-energy)] ${line ? "sm:block" : ""}`}>{children}</span>

/**
 * Mode présentation du pitch : l'essentiel de la page en huit écrans, à dérouler devant un client. Le
 * contenu et les chiffres sont ceux de la page.
 */
export function PitchStory({ onClose }: { onClose: () => void }) {
  const report = useReportStore((s) => s.report)
  const industrialised = usePilotageStore((s) => s.valueFor("agents_industrialises"))
  const { t, n, lang } = useI18n()
  const content = pitchContent(lang)
  const agents = useMemo(() => agentPortfolio(report), [report])
  const ready = agents.filter((a) => a.ready)
  const missions = agents.reduce((sum, a) => sum + a.missions, 0)
  const byCode = new Map(ready.map((a) => [a.id, a]))
  const needs = content.clientNeeds.flatMap((need) => {
    const agent = byCode.get(need.code)
    return agent ? [{ ...need, agent }] : []
  })

  const slides: StorySlide[] = [
    {
      id: "cover",
      title: "AI4CYB Makers",
      content: (
        <div className="grid items-center gap-8 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <p className="mb-5 text-base font-semibold text-white/75">{t("Wavestone Cybersécurité", "Wavestone Cybersecurity")}</p>
            <StoryTitle sub={t(`${agents.length} agents, ${missions} missions déjà réalisées avec eux.`, `${agents.length} agents, ${missions} engagements already delivered with them.`)}>
              {t("Des consultants cyber qui fabriquent ", "Cyber consultants who build ")}
              <Green>{t("leurs propres agents IA", "their own AI agents")}</Green>
            </StoryTitle>
          </div>
          <AgentConstellation className="hidden sm:block" />
        </div>
      ),
    },
    {
      id: "needs",
      title: t("Vos enjeux", "Your challenges"),
      content: (
        <div>
          <StoryTitle>
            {t("Vos questions, ", "Your questions, ")}
            <Green line>{t("nos agents pour y répondre", "our agents to answer them")}</Green>
          </StoryTitle>
          <ul className="mt-8 grid gap-x-12 lg:grid-cols-2">
            {needs.map(({ code, question, agent }, i) => (
              <li key={code} className="anim-rise border-t border-white/15 py-3.5" style={{ ["--i" as string]: i }}>
                <p className="text-base leading-snug sm:text-lg">{question}</p>
                <p className="mt-0.5 text-sm font-semibold text-[var(--color-energy)]">{agent.name}</p>
              </li>
            ))}
          </ul>
        </div>
      ),
    },
    {
      id: "chain",
      title: t("La chaîne", "The chain"),
      content: (
        <div>
          <StoryTitle sub={t("De l'idée du consultant à l'agent utilisé en mission, chaque étape est maîtrisée.", "From the consultant's idea to the agent used on an engagement, every step is controlled.")}>
            {t("Une chaîne de développement ", "A ")}
            <Green>{t("sécurisée de bout en bout", "development chain secured end to end")}</Green>
          </StoryTitle>
          <ol className="mt-10 grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
            {content.vibeChain.map((step, i) => (
              <li key={step.id} className="anim-rise flex gap-4" style={{ ["--i" as string]: i }}>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-[var(--color-energy)] text-lg font-semibold text-[var(--color-energy)]">{i + 1}</span>
                <span>
                  <span className="block text-xl font-semibold">{step.title}</span>
                  <span className="mt-1 block text-sm leading-relaxed text-white/75">{step.benefit}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      ),
    },
    {
      id: "principles",
      title: t("Nos principes", "Our principles"),
      content: (
        <div>
          <StoryTitle>
            {t("Six engagements, ", "Six commitments, ")}
            <Green line>{t("les mêmes pour chaque agent", "the same for every agent")}</Green>
          </StoryTitle>
          <ul className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {content.agentPrinciples.map((p, i) => {
              const Icon = PRINCIPLE_ICONS[p.icon]
              return (
                <li key={p.icon} className="anim-rise" style={{ ["--i" as string]: i }}>
                  <Icon className="h-9 w-9 text-[var(--color-energy)]" strokeWidth={1.5} aria-hidden />
                  <p className="mt-3 text-xl font-semibold">{p.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-white/75">{p.description}</p>
                </li>
              )
            })}
          </ul>
        </div>
      ),
    },
    {
      id: "industrialisation",
      title: t("Industrialiser", "Industrialise"),
      content: (
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <StoryTitle sub={t("Chaque agent suit la même trajectoire, mesurée et pilotée.", "Every agent follows the same trajectory, measured and steered.")}>
            <span className="block text-8xl sm:text-9xl">{industrialised}</span>
            {t("agents ", "")}
            <Green>{t("industrialisés", "industrialised")}</Green>
            {t("", " agents")}
          </StoryTitle>
          <div>
            <p className="text-base font-semibold text-white/75">{t("Ce que nous visons pour chacun", "What we aim for with each one")}</p>
            <ol className="mt-5 space-y-5">
              {content.industrialisationCriteria.map((c, i) => (
                <li key={c} className="anim-rise flex gap-4 text-lg leading-snug" style={{ ["--i" as string]: i }}>
                  <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[var(--color-energy)]" strokeWidth={1.75} aria-hidden />
                  {c}
                </li>
              ))}
            </ol>
          </div>
        </div>
      ),
    },
    {
      id: "agents",
      title: t("Nos agents", "Our agents"),
      content: (
        <div>
          <StoryTitle>
            <Green>{n(ready.length, ["agent utilisable", "agents utilisables"], ["agent", "agents"])}</Green>
            {t(" dès maintenant en mission", " usable in engagements right now")}
          </StoryTitle>
          <ul className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {ready.map((a, i) => {
              const Icon = THEME_ICONS[a.theme] ?? ShieldCheck
              return (
                <li key={a.id} className="anim-rise flex min-w-0 items-center gap-4 rounded-2xl border border-white/20 bg-white/8 px-5 py-3.5" style={{ ["--i" as string]: i }}>
                  <Icon className="h-7 w-7 shrink-0 text-[var(--color-energy)]" strokeWidth={1.5} aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-lg font-semibold">{a.name}</span>
                    <span className="block text-xs text-white/65">{themeLabel(a.theme, lang)}</span>
                  </span>
                  {a.missions > 0 && <span className="shrink-0 text-sm font-medium text-white/85">{n(a.missions, ["mission", "missions"], ["engagement", "engagements"])}</span>}
                </li>
              )
            })}
          </ul>
        </div>
      ),
    },
    {
      id: "demo",
      title: t("Démo en direct", "Live demo"),
      content: (
        <div>
          <StoryTitle>
            {t("Le mieux, c'est de ", "The best way is to ")}
            <Green>{t("les voir à l'œuvre", "see them at work")}</Green>
          </StoryTitle>
          <div className="mt-10 grid gap-5 lg:grid-cols-2">
            {content.demoScenarios.map((s) => (
              <article key={s.code} className="flex flex-col rounded-3xl border border-white/20 bg-white/8 p-7 sm:p-9">
                <h3 className="text-2xl font-semibold sm:text-3xl">{s.name}</h3>
                <p className="mt-2 text-base text-white/80">{s.tagline}</p>
                <ul className="mt-6 mb-8 space-y-2.5">
                  {s.steps.map((step) => (
                    <li key={step.title} className="flex gap-3 text-sm text-white/90">
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--color-energy)]" strokeWidth={1.75} aria-hidden />
                      {step.title}
                    </li>
                  ))}
                </ul>
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="mt-auto inline-flex items-center gap-2 self-start rounded-full bg-[var(--color-energy)] px-6 py-3 text-sm font-semibold text-[var(--color-primary-dark)]">
                  {s.internal ? <Lock className="h-4 w-4" aria-hidden /> : <PlayCircle className="h-4 w-4" aria-hidden />}
                  {t("Ouvrir la démo", "Open the demo")}
                </a>
              </article>
            ))}
          </div>
        </div>
      ),
    },
    {
      id: "end",
      title: t("À vous", "Over to you"),
      content: (
        <StoryTitle sub={t("Choisissons ensemble l'agent à essayer en premier.", "Let's choose together which agent to try first.")}>
          <span className="block max-w-5xl sm:text-7xl sm:leading-[1.08]">
            {t("Par quel enjeu ", "Which challenge shall we ")}
            <Green>{t("commence-t-on ?", "start with?")}</Green>
          </span>
        </StoryTitle>
      ),
    },
  ]

  return <StoryDeck slides={slides} label={t("Pitch client, présentation plein écran", "Client pitch, full-screen presentation")} onClose={onClose} />
}
