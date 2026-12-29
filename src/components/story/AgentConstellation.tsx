import { useMemo, useState } from "react"
import { useReportStore } from "../../store/reportStore"
import { agentPortfolio } from "../../lib/agentPortfolio"
import { LABEL_SIZE, layoutConstellation } from "../../lib/constellation"
import { themeLabel } from "../../lib/pitch.en"
import { useI18n } from "../../i18n"

const ENERGY = "#04f06a"

/**
 * « La constellation AI4CYB » : la signature visuelle de la communauté, dessinée à partir des données.
 * Chaque agent est un astre dont la taille suit ses missions ; chaque point en orbite est un maker de
 * son équipe (jamais nommé : le site est public) ; un trait relie deux agents qui partagent un maker
 * ou un sujet. Conçue pour un fond sombre.
 */
export function AgentConstellation({
  width = 560,
  height = 460,
  labels = 5,
  legend = false,
  className = "",
}: {
  width?: number
  height?: number
  /** Nombre d'agents (les plus utilisés) nommés d'emblée ; les autres le sont au survol. */
  labels?: number
  legend?: boolean
  className?: string
}) {
  const report = useReportStore((s) => s.report)
  const { t, n, lang } = useI18n()
  const [active, setActive] = useState<string | null>(null)

  const agents = useMemo(() => agentPortfolio(report), [report])
  const { stars, links } = useMemo(() => layoutConstellation(agents, width, height, labels), [agents, width, height, labels])
  const scale = Math.min(width, height) / 460
  const makers = new Set(agents.flatMap((a) => a.makers)).size
  const missions = agents.reduce((sum, a) => sum + a.missions, 0)
  const current = stars.find((s) => s.agent.id === active)

  const description = t(
    `Constellation des ${agents.length} agents de la communauté, de leurs ${missions} missions et de leurs ${makers} makers.`,
    `Constellation of the community's ${agents.length} agents, their ${missions} engagements and their ${makers} makers.`,
  )

  return (
    <figure className={`relative ${className}`}>
      <svg viewBox={`0 0 ${width} ${height}`} className="block h-auto w-full overflow-visible" role="img" aria-label={description} onPointerLeave={() => setActive(null)}>
        <defs>
          <radialGradient id="star-core" cx="0.35" cy="0.3">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.55" stopColor="#d6c9ff" />
            <stop offset="1" stopColor="#8f6df5" />
          </radialGradient>
          <radialGradient id="star-core-top" cx="0.35" cy="0.3">
            <stop offset="0" stopColor="#eafff2" />
            <stop offset="0.5" stopColor={ENERGY} />
            <stop offset="1" stopColor="#02b84f" />
          </radialGradient>
          <radialGradient id="star-halo">
            <stop offset="0.35" stopColor={ENERGY} stopOpacity="0.32" />
            <stop offset="1" stopColor={ENERGY} stopOpacity="0" />
          </radialGradient>
        </defs>

        {links.map(({ from, to, kind }) => {
          const lit = active !== null && (from.agent.id === active || to.agent.id === active)
          return (
            <line
              key={`${from.agent.id}-${to.agent.id}`}
              x1={from.x}
              y1={from.y}
              x2={to.x}
              y2={to.y}
              stroke={kind === "makers" || lit ? ENERGY : "#ffffff"}
              strokeOpacity={lit ? 0.95 : kind === "makers" ? 0.6 : 0.24}
              strokeWidth={(lit ? 2 : 1.3) * scale}
              className="transition-all duration-300"
            />
          )
        })}

        {stars.map(({ agent, x, y, r, reach, label }, i) => {
          const dimmed = active !== null && active !== agent.id
          const top = i < 2 && agent.missions > 0
          const orbit = (r + reach) / 2 + 3 * scale
          return (
            <g
              key={agent.id}
              className="anim-star cursor-default"
              style={{ ["--i" as string]: i, transformOrigin: `${x}px ${y}px` }}
              onPointerEnter={() => setActive(agent.id)}
              onClick={() => setActive(active === agent.id ? null : agent.id)}
            >
              <g opacity={dimmed ? 0.35 : 1} className="transition-opacity duration-300">
                {/* Zone de survol plus large que l'astre. */}
                <circle cx={x} cy={y} r={reach + 8 * scale} fill="transparent" />
                {top && <circle cx={x} cy={y} r={r * 2.1} fill="url(#star-halo)" />}
                {agent.makers.length > 0 && <circle cx={x} cy={y} r={orbit} fill="none" stroke="#ffffff" strokeOpacity="0.2" strokeWidth={scale} />}
                <circle
                  cx={x}
                  cy={y}
                  r={r}
                  className={agent.ready ? (top ? "star-core-top" : "star-core") : undefined}
                  fill={agent.ready ? (top ? "url(#star-core-top)" : "url(#star-core)") : "rgba(255,255,255,0.1)"}
                  stroke={agent.ready ? "none" : "rgba(255,255,255,0.7)"}
                  strokeWidth={1.4 * scale}
                  strokeDasharray={agent.ready ? undefined : `${3 * scale} ${3 * scale}`}
                />
                <g className="anim-orbit" style={{ transformOrigin: `${x}px ${y}px`, animationDuration: `${46 + (i % 5) * 9}s`, animationDirection: i % 2 ? "reverse" : "normal" }}>
                  {agent.makers.map((maker, m) => {
                    const angle = (m / agent.makers.length) * Math.PI * 2 + i
                    return <circle key={maker} cx={x + Math.cos(angle) * orbit} cy={y + Math.sin(angle) * orbit} r={2.7 * scale} fill="#ffffff" />
                  })}
                </g>
                {agent.missions >= 5 && (
                  <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={r * 0.8} fontWeight="600" fill="#130835">
                    {agent.missions}
                  </text>
                )}
                {label && (
                  <text x={label.x} y={label.y} textAnchor={label.anchor} fontSize={LABEL_SIZE * scale} fontWeight="500" fill="#ffffff" stroke="#2c1680" strokeWidth={3.5 * scale} paintOrder="stroke">
                    {agent.name}
                  </text>
                )}
              </g>
            </g>
          )
        })}
      </svg>

      {current && (
        <div
          className="pointer-events-none absolute z-10 w-max max-w-[15rem] rounded-xl bg-white px-3 py-2 text-left shadow-[var(--shadow-raised)]"
          style={{
            left: `${(current.x / width) * 100}%`,
            top: `${((current.y - current.reach) / height) * 100}%`,
            transform: `translate(${current.x > width * 0.7 ? "-85%" : current.x < width * 0.3 ? "-15%" : "-50%"}, calc(-100% - 8px))`,
          }}
        >
          <p className="text-sm font-semibold text-[var(--color-primary)]">{current.agent.name}</p>
          <p className="text-xs text-[var(--color-text-muted)]">{themeLabel(current.agent.theme, lang)}</p>
          <p className="mt-1 text-xs font-medium text-[var(--color-text)]">
            {current.agent.missions > 0
              ? n(current.agent.missions, ["mission réalisée", "missions réalisées"], ["engagement delivered", "engagements delivered"])
              : current.agent.ready
                ? t("Prêt pour sa première mission", "Ready for its first engagement")
                : t("En développement", "In development")}
          </p>
          {current.agent.makers.length > 0 && (
            <p className="text-xs text-[var(--color-text-muted)]">
              {t("Équipe : ", "Team: ")}
              {n(current.agent.makers.length, ["consultant", "consultants"], ["consultant", "consultants"])}
            </p>
          )}
        </div>
      )}

      {legend && (
        <figcaption className="mt-3 flex flex-wrap justify-center gap-x-5 gap-y-1.5 text-[11px] text-white/75">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full" style={{ background: "radial-gradient(circle at 35% 30%, #fff, #8f6df5)" }} aria-hidden />
            {t("un agent, plus grand s'il a plus de missions", "an agent, larger with more engagements")}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-white" aria-hidden />
            {t("un consultant de son équipe (maker)", "a consultant on its team (maker)")}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-4 rounded-full bg-[var(--color-energy)]" aria-hidden />
            {t("un consultant en commun", "a shared consultant")}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-4 rounded-full bg-white/40" aria-hidden />
            {t("un même sujet", "a shared topic")}
          </span>
        </figcaption>
      )}
    </figure>
  )
}
