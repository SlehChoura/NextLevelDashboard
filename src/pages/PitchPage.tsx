import { useCallback, useEffect, useState, type ReactNode } from "react"
import { Bot, Compass, Factory, MessageCircleQuestion, PlayCircle, Workflow } from "lucide-react"
import { PitchHero, type HeroStat } from "../components/pitch/PitchHero"
import { ClientNeeds } from "../components/pitch/ClientNeeds"
import { PitchStory } from "../components/pitch/PitchStory"
import { MakerChain } from "../components/pitch/MakerChain"
import { AgentPrinciples } from "../components/pitch/AgentPrinciples"
import { IndustrialisationPilotage } from "../components/pitch/IndustrialisationPilotage"
import { AgentsShowcase } from "../components/pitch/AgentsShowcase"
import { DemoGuide } from "../components/pitch/DemoGuide"
import { useReportStore } from "../store/reportStore"
import { usePilotageStore } from "../store/pilotageStore"
import { dashboardMetrics } from "../lib/dashboardMetrics"
import { useI18n } from "../i18n"

const CHAPTERS = [
  { id: "enjeux", label: "Vos enjeux", labelEn: "Your challenges", icon: MessageCircleQuestion },
  { id: "makers", label: "Nos makers", labelEn: "Our makers", icon: Workflow },
  { id: "principes", label: "Nos principes", labelEn: "Our principles", icon: Compass },
  { id: "industrialisation", label: "Industrialiser", labelEn: "Industrialise", icon: Factory },
  { id: "agents", label: "Nos agents", labelEn: "Our agents", icon: Bot },
  { id: "demo", label: "Démo en direct", labelEn: "Live demo", icon: PlayCircle },
] as const

type ChapterId = (typeof CHAPTERS)[number]["id"]

function Chapter({ id, index, title, intro, children }: { id: ChapterId; index: number; title: string; intro: string; children: ReactNode }) {
  return (
    <section id={`pitch-${id}`} className="scroll-mt-16 pt-16" aria-labelledby={`pitch-${id}-title`}>
      <div className="mb-6 flex items-end gap-4">
        <span className="text-5xl leading-none font-semibold text-[var(--color-accent)]/15 tabular-nums sm:text-6xl" aria-hidden>
          {String(index).padStart(2, "0")}
        </span>
        <div>
          <h2 id={`pitch-${id}-title`} className="text-2xl font-semibold text-[var(--color-text)] sm:text-3xl">
            {title}
          </h2>
          <p className="mt-1 max-w-3xl text-sm text-[var(--color-text-muted)] sm:text-base">{intro}</p>
        </div>
      </div>
      {children}
    </section>
  )
}

/**
 * Page de présentation de la communauté AI4CYB Makers à un client, en six chapitres : ses enjeux et les
 * agents qui y répondent, la chaîne de vibe coding, les principes, l'industrialisation, le catalogue et
 * deux démos guidées. Page suivante / précédente change de chapitre ; le mode présentation en projette
 * l'essentiel, un écran à la fois (PitchStory).
 */
export function PitchPage() {
  const [activeChapter, setActiveChapter] = useState<ChapterId>("enjeux")
  const [presenting, setPresenting] = useState(false)
  const { t, lang } = useI18n()

  const report = useReportStore((s) => s.report)
  const consultants = usePilotageStore((s) => s.valueFor("consultants_vibe_coding"))
  const licences = usePilotageStore((s) => s.valueFor("licences_claude"))
  const metrics = dashboardMetrics(report)
  const stats: HeroStat[] = [
    { value: metrics.agents, label: t("agents développés par la communauté", "agents developed by the community") },
    { value: metrics.ready, label: t("agents utilisables en mission opérationnelle", "agents usable in live engagements") },
    { value: metrics.missions, label: t("missions réalisées avec nos agents", "engagements delivered with our agents") },
    { value: consultants, label: t("consultants formés au vibe coding", "consultants trained in vibe coding") },
    { value: licences, label: t("makers équipés de Claude Code", "makers equipped with Claude Code") },
  ]

  const goTo = useCallback((id: ChapterId) => {
    document.getElementById(`pitch-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" })
  }, [])

  // Chapitre en cours de lecture, pour la navigation.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) setActiveChapter(visible[0].target.id.replace("pitch-", "") as ChapterId)
      },
      { rootMargin: "-30% 0px -60% 0px" },
    )
    for (const c of CHAPTERS) {
      const el = document.getElementById(`pitch-${c.id}`)
      if (el) observer.observe(el)
    }
    return () => observer.disconnect()
  }, [])

  // Page suivante / précédente (ou Alt + flèches) changent de chapitre.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null
      if (target && (target.isContentEditable || ["INPUT", "SELECT", "TEXTAREA"].includes(target.tagName))) return
      const forward = e.key === "PageDown" || (e.key === "ArrowRight" && e.altKey)
      const backward = e.key === "PageUp" || (e.key === "ArrowLeft" && e.altKey)
      if (!forward && !backward) return
      const index = CHAPTERS.findIndex((c) => c.id === activeChapter)
      const next = CHAPTERS[Math.min(CHAPTERS.length - 1, Math.max(0, index + (forward ? 1 : -1)))]
      e.preventDefault()
      goTo(next.id)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [activeChapter, goTo])

  const chapterIndex = CHAPTERS.findIndex((c) => c.id === activeChapter)

  return (
    <div>
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
        <PitchHero stats={stats} onPresent={() => setPresenting(true)} onStart={() => goTo("enjeux")} />

        {/* Navigation entre chapitres, toujours visible pendant la présentation. */}
        <nav
          aria-label={t("Chapitres du pitch", "Pitch chapters")}
          className="no-print sticky top-2 z-30 mt-6 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)]/90 p-1.5 shadow-[var(--shadow-card)] backdrop-blur"
        >
          <ol className="relative grid grid-cols-6">
            <span
              className="absolute inset-y-0 rounded-full transition-all duration-500"
              style={{ width: `${100 / CHAPTERS.length}%`, left: `${(chapterIndex * 100) / CHAPTERS.length}%`, background: "var(--gradient-brand)" }}
              aria-hidden
            />
            {CHAPTERS.map((c, i) => {
              const Icon = c.icon
              const active = c.id === activeChapter
              return (
                <li key={c.id} className="relative">
                  <button
                    type="button"
                    onClick={() => goTo(c.id)}
                    aria-current={active ? "step" : undefined}
                    className={`flex w-full items-center justify-center gap-2 rounded-full px-2 py-2 text-xs font-semibold transition-colors duration-300 sm:text-sm ${
                      active ? "text-white" : "text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden />
                    <span className="hidden lg:inline">
                      {i + 1}. {lang === "en" ? c.labelEn : c.label}
                    </span>
                    <span className="lg:hidden">{i + 1}</span>
                  </button>
                </li>
              )
            })}
          </ol>
        </nav>

        <Chapter
          id="enjeux"
          index={1}
          title={t("Vos enjeux, et les agents qui y répondent", "Your challenges, and the agents that meet them")}
          intro={t("Choisissez la question qui vous parle : un agent y répond déjà.", "Pick the question that speaks to you: an agent already answers it.")}
        >
          <ClientNeeds />
        </Chapter>

        <Chapter
          id="makers"
          index={2}
          title={t("Des makers, et toute une chaîne de vibe coding sécurisée", "Makers, backed by a complete and secure vibe coding chain")}
          intro={t(
            "Chez Wavestone Cybersécurité, les consultants conçoivent eux-mêmes leurs agents IA, sur une chaîne de vibe coding complète, sécurisée et documentée.",
            "At Wavestone Cybersecurity, consultants design their own AI agents, on a complete, secure and documented vibe coding chain.",
          )}
        >
          <MakerChain />
        </Chapter>

        <Chapter
          id="principes"
          index={3}
          title={t("Des principes communs à tous nos agents", "Principles shared by all our agents")}
          intro={t(
            "Six règles de conception, les mêmes pour chaque agent, avant qu'il ne soit proposé en mission.",
            "Six design rules, the same for every agent, before it is offered on an engagement.",
          )}
        >
          <AgentPrinciples />
        </Chapter>

        <Chapter
          id="industrialisation"
          index={4}
          title={t("Industrialiser nos agents, et les piloter", "Industrialising our agents, and steering them")}
          intro={t(
            "Un objectif chiffré, des critères exigeants et un suivi continu : chaque agent progresse sur une trajectoire mesurée.",
            "A quantified objective, demanding criteria and continuous tracking: every agent progresses along a measured trajectory.",
          )}
        >
          <IndustrialisationPilotage />
        </Chapter>

        <Chapter
          id="agents"
          index={5}
          title={t("Des agents déjà au service de nos missions", "Agents already serving our engagements")}
          intro={t(
            "Identité, conformité, audit, gestion de crise : un catalogue qui grandit chaque mois, avec des démos accessibles en direct.",
            "Identity, compliance, audit, crisis management: a catalogue that grows every month, with demos available live.",
          )}
        >
          <AgentsShowcase />
        </Chapter>

        <Chapter
          id="demo"
          index={6}
          title={t("Place à la démo", "Over to the demo")}
          intro={t(
            "Deux agents en action, fonctionnalité par fonctionnalité, et ce qu'ils changent pour vos équipes.",
            "Two agents in action, feature by feature, and what they change for your teams.",
          )}
        >
          <DemoGuide />
        </Chapter>

        <section className="mt-16 overflow-hidden rounded-[28px] p-8 text-center text-white sm:p-12" style={{ background: "var(--gradient-brand)" }}>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/70">AI4CYB Makers</p>
          <p className="mx-auto mt-3 max-w-3xl text-2xl font-semibold sm:text-3xl">
            {t("L'expertise cyber de nos consultants, ", "Our consultants' cyber expertise, ")}
            <span className="text-[var(--color-energy)]">{t("démultipliée par des agents", "multiplied by agents")}</span>
            {t(" conçus pour vos enjeux.", " designed for your challenges.")}
          </p>
          <div className="no-print mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => goTo("agents")}
              className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[var(--color-primary)]"
            >
              {t("Revoir les agents", "Back to the agents")}
            </button>
            <button
              type="button"
              onClick={() => goTo("demo")}
              className="rounded-full border border-white/35 px-5 py-2.5 text-sm font-semibold text-white"
            >
              {t("Revoir les démos", "Back to the demos")}
            </button>
          </div>
        </section>
      </div>
      {presenting && <PitchStory onClose={() => setPresenting(false)} />}
    </div>
  )
}
