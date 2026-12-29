import { ArrowDown, Play } from "lucide-react"
import { CountUp } from "../ui/CountUp"
import { AgentConstellation } from "../story/AgentConstellation"
import { useI18n } from "../../i18n"

export interface HeroStat {
  value: number
  label: string
}

/**
 * Ouverture du pitch : promesse de la communauté, constellation de ses agents et chiffres clés tirés
 * des données de l'application (ils suivent chaque mise à jour du fichier de suivi).
 */
export function PitchHero({ stats, onPresent, onStart }: { stats: HeroStat[]; onPresent: () => void; onStart: () => void }) {
  const { t } = useI18n()
  return (
    <section
      className="print-exact relative overflow-hidden rounded-[32px] text-white shadow-[var(--shadow-raised)]"
      style={{ background: "radial-gradient(110% 100% at 90% 0%, #4a21d0 0%, #2c1680 45%, #130835 100%)" }}
    >
      <div className="grid items-center gap-6 px-6 pt-10 pb-6 sm:px-10 lg:px-12 xl:grid-cols-[1.08fr_1fr]">
        <div>
          <p className="anim-rise text-base font-semibold text-white/75">{t("Wavestone Cybersécurité", "Wavestone Cybersecurity")} · AI4CYB Makers</p>
          <h1 className="anim-rise mt-4 text-4xl leading-[1.08] font-semibold tracking-tight text-balance sm:text-[54px]" style={{ ["--i" as string]: 1 }}>
            {t("Des consultants cyber qui fabriquent ", "Cyber consultants who build ")}
            <span className="text-[var(--color-energy)]">{t("leurs propres agents IA", "their own AI agents")}</span>
          </h1>
          <p className="anim-rise mt-5 max-w-xl text-base text-white/80 sm:text-lg" style={{ ["--i" as string]: 2 }}>
            {t(
              "Une communauté de makers, une chaîne de développement industrielle et sécurisée, et des agents déjà utilisés en mission chez nos clients.",
              "A community of makers, an industrial and secure development chain, and agents already used on engagements with our clients.",
            )}
          </p>

          <div className="no-print anim-rise mt-8 flex flex-wrap gap-3" style={{ ["--i" as string]: 3 }}>
            <button
              type="button"
              onClick={onPresent}
              className="inline-flex items-center gap-2 rounded-full bg-[var(--color-energy)] px-6 py-3 text-sm font-semibold text-[var(--color-primary-dark)] transition-transform duration-200 hover:-translate-y-0.5"
            >
              <Play className="h-4 w-4 fill-current" aria-hidden />
              {t("Mode présentation", "Presentation mode")}
            </button>
            <button
              type="button"
              onClick={onStart}
              className="inline-flex items-center gap-2 rounded-full border border-white/35 px-6 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-white/10"
            >
              {t("Partir de vos enjeux", "Start from your challenges")}
              <ArrowDown className="h-4 w-4" aria-hidden />
            </button>
          </div>
        </div>
        <AgentConstellation />
      </div>

      <dl className="grid grid-cols-2 border-t border-white/15 bg-white/[0.05] sm:grid-cols-3 sm:px-4 lg:grid-cols-5 lg:px-6 print:grid-cols-5">
        {stats.map((stat, i) => (
          <div key={stat.label} className="anim-rise flex flex-col-reverse justify-end px-6 py-5" style={{ ["--i" as string]: 4 + i }}>
            <dt className="mt-1 text-sm leading-snug text-white/75">{stat.label}</dt>
            <dd className="text-4xl font-semibold tracking-tight tabular-nums">
              <CountUp value={stat.value} />
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
