import type { PortfolioAgent } from "../../lib/agentPortfolio"

/** Classement des agents par missions : barres proportionnelles, valeur en bout de barre. */
export function MissionsRanking({ agents }: { agents: PortfolioAgent[] }) {
  const max = Math.max(1, ...agents.map((a) => a.missions))
  return (
    <ol className="space-y-2.5">
      {agents.map((a, i) => (
        <li key={a.id} className="grid grid-cols-[minmax(0,9.5rem)_minmax(0,1fr)] items-center gap-3 text-sm sm:grid-cols-[minmax(0,12rem)_minmax(0,1fr)]">
          <span className={`truncate ${i < 3 ? "font-semibold text-[var(--color-text)]" : "text-[var(--color-text-muted)]"}`} title={a.name}>
            {a.name}
          </span>
          <span className="flex items-center gap-2">
            <span
              className="print-exact anim-bar block h-4 rounded-r-md rounded-l-sm"
              style={{ width: `calc((100% - 2.5rem) * ${a.missions / max})`, background: i < 3 ? "var(--gradient-brand)" : "#b9a7f0", animationDelay: `${i * 60}ms` }}
            />
            <span className="font-semibold text-[var(--color-primary)] tabular-nums">{a.missions}</span>
          </span>
        </li>
      ))}
    </ol>
  )
}
