import { Link } from "react-router-dom"
import { ArrowRight, Check } from "lucide-react"
import { isEventReached, type PilotageObjective } from "../../lib/pilotage"
import { useI18n } from "../../i18n"
import { LineConcept } from "../ui/LineConcept"

export interface ShowcasedObjective {
  objective: PilotageObjective
  current: number
  target: number
  percent: number
}

/**
 * Vitrine des succès de la communauté (accueil) : les objectifs atteints en grand, sur le dégradé
 * signature, puis ce qu'il reste à débloquer et à quelle distance.
 */
export function SuccessShowcase({ successes, remaining }: { successes: ShowcasedObjective[]; remaining: ShowcasedObjective[] }) {
  const { t, percent: formatPercent, objective: objectiveText } = useI18n()
  const total = successes.length + remaining.length
  if (successes.length === 0) return null
  return (
    <section
      className="print-break-avoid print-exact relative overflow-hidden rounded-3xl p-6 text-white shadow-[var(--shadow-raised)] sm:p-9"
      style={{ background: "var(--gradient-brand)" }}
      aria-labelledby="success-showcase-title"
    >
      <LineConcept className="absolute -right-10 -bottom-8 h-56 w-2/3 opacity-25" />
      <div className="relative flex flex-wrap items-end justify-between gap-3">
        <h2 id="success-showcase-title" className="text-2xl font-semibold tracking-tight sm:text-3xl">
          <span className="text-[var(--color-energy)]">{t(`${successes.length} objectifs atteints`, `${successes.length} objectives met`)}</span> {t(`sur ${total}`, `out of ${total}`)}
        </h2>
        <Link to="/pilotage" className="inline-flex items-center gap-1.5 text-sm font-semibold text-white/85 hover:text-white hover:underline">
          {t("Voir le pilotage", "See the steering page")}
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
      <ul className="relative mt-6 grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
        {successes.map(({ objective, current, target }, i) => (
          <li key={objective.id} className="anim-rise flex items-start gap-3" style={{ ["--i" as string]: i }}>
            <span className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--color-energy)] text-[var(--color-primary)]">
              <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden />
            </span>
            <span className="min-w-0">
              <span className="block text-2xl leading-none font-semibold tabular-nums">
                {isEventReached(objective, current, target) ? objectiveText(objective).event : objective.unit === "%" ? formatPercent(current) : current}
                {current > target && objective.direction === "up" && (
                  <span className="ml-2 text-xs font-semibold text-[var(--color-energy)]">{t(`cible ${target} dépassée`, `target of ${target} exceeded`)}</span>
                )}
              </span>
              <span className="mt-1 block text-sm leading-snug text-white/85">{objectiveText(objective).label}</span>
            </span>
          </li>
        ))}
      </ul>
      {remaining.length > 0 && (
        <div className="relative mt-8 border-t border-white/20 pt-6">
          <h3 className="text-base font-semibold">{t("Les prochains à débloquer", "Next to unlock")}</h3>
          <ul className="mt-4 grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
            {remaining.map(({ objective, current, target, percent }) => (
              <li key={objective.id} className="flex flex-col justify-between gap-2">
                <span className="text-sm leading-snug text-white/85">{objectiveText(objective).label}</span>
                <span>
                  <span className="flex justify-between text-xs tabular-nums">
                    <strong className="font-semibold">
                      {current} / {target}
                    </strong>
                    <span className="text-white/75">{formatPercent(percent)}</span>
                  </span>
                  <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-white/20">
                    <span className="anim-bar block h-full rounded-full bg-white" style={{ width: `${Math.min(100, percent)}%` }} />
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
