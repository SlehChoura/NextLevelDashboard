import { useEffect, useRef, useState } from "react"
import { useI18n } from "../../i18n"

export interface TrajectoryPoint {
  date: string
  value: number
}

/** Graduations rondes de 0 au-dessus de `max` (4 ou 5 pas). */
function ticksFor(max: number): number[] {
  const rough = Math.max(1, max) / 4
  const power = 10 ** Math.floor(Math.log10(rough))
  const step = Math.max(1, [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= rough) ?? rough)
  const count = Math.ceil(max / step)
  return Array.from({ length: count + 1 }, (_, i) => i * step)
}

/** Largeur réelle du conteneur : le texte du graphique garde ainsi la même taille du mobile au grand écran. */
function useWidth(initial: number) {
  const ref = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(initial)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(([entry]) => entry.contentRect.width > 0 && setWidth(Math.round(entry.contentRect.width)))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return [ref, width] as const
}

/**
 * Évolution d'un indicateur sur l'année : l'axe du temps est proportionnel (deux points de suivi
 * espacés d'un mois sont deux fois plus éloignés que deux points espacés de 15 jours), la cible est un
 * trait pointillé. Survol ou flèches du clavier : valeur à chaque point de suivi.
 */
export function TrajectoryChart({
  points,
  target,
  label,
  unit,
  height = 320,
  dark = false,
}: {
  points: TrajectoryPoint[]
  target?: number
  label: string
  unit: string
  height?: number
  /** Sur le dégradé sombre (récit plein écran). */
  dark?: boolean
}) {
  const { t, date } = useI18n()
  const [ref, width] = useWidth(900)
  const [hover, setHover] = useState<number | null>(null)
  if (points.length < 2) return null

  const ink = dark ? "rgba(255,255,255,0.75)" : "var(--color-text-muted)"
  const line = dark ? "#04f06a" : "var(--color-accent)"
  const surface = dark ? "#2a1478" : "#ffffff"
  const pad = { left: 36, right: 64, top: 26, bottom: 30 }
  const time = (iso: string) => Date.parse(iso)
  const start = time(points[0].date)
  const end = time(points[points.length - 1].date)
  const ticks = ticksFor(Math.max(target ?? 0, ...points.map((p) => p.value)))
  const max = ticks[ticks.length - 1]
  const x = (iso: string) => pad.left + ((time(iso) - start) / Math.max(1, end - start)) * (width - pad.left - pad.right)
  const y = (v: number) => height - pad.bottom - (v / max) * (height - pad.top - pad.bottom)

  const path = points.map((p, i) => `${i ? "L" : "M"} ${x(p.date).toFixed(1)} ${y(p.value).toFixed(1)}`).join(" ")
  const last = points[points.length - 1]
  const crossed = target === undefined ? -1 : points.findIndex((p) => p.value >= target)
  const short = (iso: string) => date(iso, { day: "2-digit", month: "2-digit" })

  // Dates affichées sous l'axe : pas deux étiquettes à moins de 44 px l'une de l'autre, la dernière d'abord.
  const shownDates: string[] = []
  for (const p of points.slice().reverse()) if (shownDates.every((d) => Math.abs(x(d) - x(p.date)) > 44)) shownDates.push(p.date)

  const near = (clientX: number, box: DOMRect) => {
    const px = ((clientX - box.left) / box.width) * width
    return points.reduce((best, p, i) => (Math.abs(x(p.date) - px) < Math.abs(x(points[best].date) - px) ? i : best), 0)
  }
  const point = hover === null ? null : points[hover]

  return (
    <div ref={ref} className="relative w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="block w-full touch-pan-y rounded-lg"
        role="img"
        tabIndex={0}
        aria-label={t(
          `${label} : de ${points[0].value} le ${short(points[0].date)} à ${last.value} le ${short(last.date)}${target !== undefined ? `, cible ${target}` : ""}.`,
          `${label}: from ${points[0].value} on ${short(points[0].date)} to ${last.value} on ${short(last.date)}${target !== undefined ? `, target ${target}` : ""}.`,
        )}
        onPointerMove={(e) => setHover(near(e.clientX, e.currentTarget.getBoundingClientRect()))}
        onPointerLeave={() => setHover(null)}
        onBlur={() => setHover(null)}
        onKeyDown={(e) => {
          if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return
          e.preventDefault()
          e.stopPropagation()
          setHover((h) => Math.min(points.length - 1, Math.max(0, (h ?? points.length - (e.key === "ArrowLeft" ? 0 : 1)) + (e.key === "ArrowRight" ? 1 : -1))))
        }}
      >
        <defs>
          <linearGradient id={dark ? "trajectory-dark" : "trajectory"} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={dark ? "#04f06a" : "#451dc7"} stopOpacity={dark ? 0.3 : 0.2} />
            <stop offset="1" stopColor={dark ? "#04f06a" : "#451dc7"} stopOpacity="0" />
          </linearGradient>
        </defs>
        {ticks.map((tick) => (
          <g key={tick}>
            <line x1={pad.left} x2={width - pad.right} y1={y(tick)} y2={y(tick)} stroke={dark ? "rgba(255,255,255,0.14)" : "var(--color-border)"} strokeWidth="1" />
            <text x={pad.left - 8} y={y(tick)} textAnchor="end" dominantBaseline="central" fontSize="12" fill={ink}>
              {tick}
            </text>
          </g>
        ))}
        {shownDates.map((d) => (
          <text key={d} x={x(d)} y={height - 8} textAnchor="middle" fontSize="12" fill={ink}>
            {short(d)}
          </text>
        ))}

        <path d={`${path} L ${x(last.date)} ${y(0)} L ${x(points[0].date)} ${y(0)} Z`} fill={`url(#${dark ? "trajectory-dark" : "trajectory"})`} className="anim-rise" />
        <path key={label} d={path} fill="none" stroke={line} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" pathLength={1} className="anim-draw" />

        {target !== undefined && (
          <g>
            <line x1={pad.left} x2={width - pad.right} y1={y(target)} y2={y(target)} stroke={dark ? "#ffffff" : "var(--color-text)"} strokeWidth="1.5" strokeDasharray="5 5" />
            <text x={pad.left + 6} y={y(target) - 9} fontSize="12" fontWeight="600" fill={dark ? "#ffffff" : "var(--color-text)"}>
              {t(`Cible ${target}`, `Target ${target}`)}
            </text>
          </g>
        )}

        {point && <line x1={x(point.date)} x2={x(point.date)} y1={pad.top} y2={y(0)} stroke={ink} strokeWidth="1" />}
        {points.map((p, i) => {
          const isLast = i === points.length - 1
          const big = isLast || i === crossed || i === hover
          return <circle key={p.date} cx={x(p.date)} cy={y(p.value)} r={big ? 6.5 : 4} fill={i === crossed && !dark ? "var(--color-success)" : line} stroke={surface} strokeWidth="2" />
        })}
        <text x={x(points[0].date)} y={y(points[0].value) + 22} textAnchor="start" fontSize="15" fontWeight="600" fill={dark ? "#ffffff" : "var(--color-text)"}>
          {points[0].value}
        </text>
        <text x={x(last.date) + 13} y={y(last.value)} dominantBaseline="central" fontSize="26" fontWeight="600" fill={dark ? "#ffffff" : "var(--color-primary)"}>
          {last.value}
        </text>
      </svg>

      {point && (
        <div
          className="pointer-events-none absolute rounded-lg bg-[var(--color-primary-dark)] px-3 py-1.5 text-xs whitespace-nowrap text-white shadow-[var(--shadow-raised)]"
          style={{
            left: `${(x(point.date) / width) * 100}%`,
            top: `${(y(point.value) / height) * 100}%`,
            transform: `translate(${x(point.date) > width * 0.75 ? "-100%" : x(point.date) < width * 0.2 ? "0" : "-50%"}, calc(-100% - 14px))`,
          }}
          role="status"
        >
          <strong className="text-sm">{point.value}</strong> {unit} · {short(point.date)}
        </div>
      )}
      <div className="sr-only">
      <table>
        <caption>{label}</caption>
        <tbody>
          {points.map((p) => (
            <tr key={p.date}>
              <th scope="row">{short(p.date)}</th>
              <td>{p.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </div>
  )
}
