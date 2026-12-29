import { useI18n } from "../../i18n"

/**
 * Un point par personne formée : ceux de la cible en blanc, ceux gagnés au-delà en vert. Sur fond
 * sombre. Au-delà de 600 personnes, chaque point en représente plusieurs (indiqué en légende).
 */
export function PeopleGrid({ value, target, columns = 30, className = "" }: { value: number; target: number; columns?: number; className?: string }) {
  const { t } = useI18n()
  const per = Math.max(1, Math.ceil(value / 600))
  const dots = Math.round(value / per)
  const goal = Math.min(dots, Math.round(target / per))
  const rows = Math.ceil(dots / columns)
  return (
    <figure className={className}>
      <svg viewBox={`0 0 ${columns * 10} ${rows * 10}`} className="block h-auto w-full" role="img" aria-label={t(`${value} personnes formées, cible ${target}`, `${value} people trained, target ${target}`)}>
        {Array.from({ length: dots }, (_, i) => (
          <circle key={i} cx={(i % columns) * 10 + 5} cy={Math.floor(i / columns) * 10 + 5} r="3.1" fill={i < goal ? "#ffffff" : "#04f06a"} fillOpacity={i < goal ? 0.62 : 1} />
        ))}
      </svg>
      <figcaption className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-white/75">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-white/60" aria-hidden />
          {t(`cible : ${target}`, `target: ${target}`)}
        </span>
        {value > target && (
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[var(--color-energy)]" aria-hidden />
            {t(`${value - target} de plus que prévu`, `${value - target} more than planned`)}
          </span>
        )}
        {per > 1 && <span>{t(`1 point = ${per} personnes`, `1 dot = ${per} people`)}</span>}
      </figcaption>
    </figure>
  )
}
