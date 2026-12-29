import { Check } from "lucide-react"
import { isEventReached, type PilotageObjective } from "../../lib/pilotage"
import { useI18n } from "../../i18n"

export interface FinishLineItem {
  objective: PilotageObjective
  current: number
  goal: number
  reached: boolean
  percent: number
}

/** Part de la piste occupée par 100 % : le reste montre les dépassements. */
const LINE_AT = 80

/**
 * Les objectifs de l'année comme une course : chaque barre avance vers une même ligne d'arrivée (la
 * cible), et la dépasse si la cible est dépassée (dépassement borné par le bord de la piste).
 */
export function FinishLine({ items, dark = false }: { items: FinishLineItem[]; dark?: boolean }) {
  const { t, percent: formatPercent, objective: objText } = useI18n()
  const muted = dark ? "text-white/70" : "text-[var(--color-text-muted)]"
  const strong = dark ? "text-white" : "text-[var(--color-text)]"
  return (
    <ul className={`grid gap-x-10 gap-y-3.5 lg:grid-cols-2 ${dark ? "print:text-black" : ""}`}>
      {items.map(({ objective, current, goal, reached, percent }, i) => {
        const width = Math.min(100, Math.max(1.5, (percent * LINE_AT) / 100))
        return (
          <li key={objective.id} className="print-break-avoid min-w-0">
            <div className="flex items-baseline justify-between gap-3">
              <span className={`flex min-w-0 items-center gap-1.5 text-sm font-medium ${strong}`}>
                {reached && <Check className={`h-4 w-4 shrink-0 ${dark ? "text-[var(--color-energy)]" : "text-[var(--color-success)]"}`} strokeWidth={2.75} aria-label={t("Atteint", "Achieved")} />}
                <span className="truncate" title={objText(objective).label}>{objText(objective).label}</span>
              </span>
              <span className={`shrink-0 text-xs tabular-nums ${muted}`}>
                {isEventReached(objective, current, goal) ? (
                  <strong className={`text-sm ${strong}`}>{t("Réalisé", "Done")}</strong>
                ) : (
                  <>
                    <strong className={`text-sm ${strong}`}>{current}</strong> / {objective.unit === "%" ? formatPercent(goal) : goal}
                  </>
                )}
              </span>
            </div>
            <div className={`relative mt-1.5 h-3 rounded-full ${dark ? "bg-white/12" : "bg-[var(--color-accent-soft)]"}`}>
              <div
                className="print-exact anim-bar h-full rounded-full"
                style={{
                  width: `${width}%`,
                  background: reached ? (dark ? "#04f06a" : "linear-gradient(90deg, #02964a, #027835)") : dark ? "rgba(255,255,255,0.6)" : "var(--color-accent)",
                  animationDelay: `${i * 50}ms`,
                }}
              />
              {/* Ligne d'arrivée */}
              <span
                className="print-exact absolute -inset-y-1 w-[3px] rounded-full"
                style={{ left: `${LINE_AT}%`, background: dark ? "#ffffff" : "var(--color-primary-dark)", boxShadow: dark ? "0 0 0 2px #2a1478" : "0 0 0 2px #ffffff" }}
                aria-hidden
              />
            </div>
          </li>
        )
      })}
    </ul>
  )
}
