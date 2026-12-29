import type { DataRow, ReportData } from "../types"
import { AGENT_PROFILES, agentDisplayName, findAgentProfile, type AgentProfile } from "./agentProfiles"
import { findCriterionByKeyword } from "./criteria"
import { isClientReadyStatus, toYesNo } from "./fixedFormatImport"
import { industrialisedCriterion } from "./dashboardMetrics"
import { normalizeText } from "./cellParsing"
import { AGENT_THEMES } from "./pitch"

/** Un agent du dashboard, rapproché de sa fiche (thème, équipe, démo). */
export interface PortfolioAgent {
  /** Référence du cas d'usage, ou identifiant de la ligne pour un agent sans fiche. */
  id: string
  profile?: AgentProfile
  row: DataRow
  name: string
  /** Thème cyber (clé française, voir AGENT_THEMES). */
  theme: string
  /** Utilisable en mission opérationnelle. */
  ready: boolean
  industrialised: boolean
  missions: number
  /** Clés anonymes des porteurs et membres d'équipe : elles servent à compter, jamais à afficher un nom. */
  makers: string[]
}

export const OTHER_THEME = "Autres"

/** Porteur et équipe d'une fiche, sans leur rôle entre parenthèses, chacun compté une seule fois. */
export function makerKeys(profile: AgentProfile): string[] {
  const keys = [profile.owner, ...profile.team].map((raw) => normalizeText(raw.replace(/\(.*?\)/g, "")))
  return Array.from(new Set(keys.filter(Boolean)))
}

/** Nombre de personnes distinctes citées dans les fiches des agents. */
export function countMakers(profiles: AgentProfile[] = AGENT_PROFILES): number {
  return new Set(profiles.flatMap(makerKeys)).size
}

/** Agents du dashboard, du plus utilisé en mission au moins utilisé. */
export function agentPortfolio(report: ReportData): PortfolioAgent[] {
  const { template, rows } = report
  const status = template.criteria.find((c) => c.key === template.statusKey)
  const missions = findCriterionByKeyword(template, "mission")
  const industrialised = industrialisedCriterion(report)
  return rows
    .map((row) => {
      const label = String(row.label ?? "")
      const profile = findAgentProfile(label)
      const count = missions ? Number(row[missions.key]) : 0
      return {
        id: profile?.code ?? row.__id,
        profile,
        row,
        // « The Deliverable Purifier – Automated Anonymization… » : le nom, sans son sous-titre.
        name: agentDisplayName(profile, label).split(" – ")[0],
        theme: (profile && AGENT_THEMES[profile.code]) ?? OTHER_THEME,
        ready: status ? isClientReadyStatus(String(row[status.key] ?? "")) : false,
        industrialised: industrialised ? toYesNo(row[industrialised.key]) === "oui" : false,
        missions: Number.isFinite(count) ? count : 0,
        makers: profile ? makerKeys(profile) : [],
      }
    })
    .sort((a, b) => b.missions - a.missions || Number(b.ready) - Number(a.ready))
}
