/**
 * Version anglaise du contenu éditorial de la page « Bilan 2026 » (même forme que `bilan.ts`).
 */
import type { Lang } from "../i18n"
import { AGENDA_2027, MILESTONES_2026, PERSPECTIVES_2027, type AgendaItem, type Milestone } from "./bilan"

export const MILESTONES_2026_EN: Milestone[] = [
  {
    period: "June – July",
    title: "The foundations",
    items: [
      "DAIS competition: 5 agents built by the teams (Benchmark Builder, CTI, NIS 2, Security Design Reviewer, Deliverable Purifier)",
      "Access to development tools (Claude Code) and API key creation protocol",
      "First agents deployed: CrisisMaker, web pentest and identity data analysis",
      "Launch of the AI for CYB Makers community channel and of a use-case showcase page",
    ],
  },
  {
    period: "September",
    title: "Upskilling",
    items: [
      "AI training built into the Cyber Academy and Workday",
      "Cyber consultants trained in vibe coding",
      "CI/CD pipeline documented",
      "First steering review (30/09)",
    ],
  },
  {
    period: "October",
    title: "Visibility",
    items: [
      "AI4CYB agents published on AI Showcase (06/10)",
      "CI/CD pipeline user guide (06/10)",
      "New features deployed on Parallax (19/10)",
      "Industrialisation criteria defined and priority actions set for each agent (20/10)",
      "Claude Code licences assigned to the community (31/10)",
    ],
  },
  {
    period: "November",
    title: "Adoption",
    items: [
      "Agent demos tested (10/11)",
      "Agents presented to the BTs and at DI Day (30/11)",
      "New “usable in live engagements” status to track real-world use",
      "Industrialised agents checked one by one (25/11)",
    ],
  },
  {
    period: "December",
    title: "Objectives achieved",
    items: [
      "Objective of 10 industrialised agents achieved",
      "Target of 50 engagements using our agents exceeded",
      "10 agents published on AI Showcase",
      "32 Claude certifications obtained, three times the target",
      "EBIOS RM (04/12) and NIS 2 (15/12) training courses built on our agents",
    ],
  },
]

/** Premiers rendez-vous de 2027, en anglais. */
export const AGENDA_2027_EN: AgendaItem[] = [
  {
    when: "15 January",
    items: ["The community's 2027 budget needs", "Data protection rules for engagements", "New agent videos", "Automated steering dashboard"],
  },
  { when: "20 January", items: ["The community's 2027 budget"] },
  { when: "31 January", items: ["Secure vibe coding guidelines in one place", "List of the next use cases to build"] },
  { when: "First quarter", items: ["Cyber threat intelligence (CTI) agent industrialised"] },
]

/** Ambitions pour 2027, en anglais. */
export const PERSPECTIVES_2027_EN = [
  "Give every agent a clear data protection framework, so it can be used in engagements sooner",
  "Complete demo modes and standard proposals, to show and sell more agents",
  "Grow the catalogue with the community's new initiatives",
]

/** Contenu éditorial du bilan dans la langue demandée. */
export function bilanContent(lang: Lang): { milestones: Milestone[]; agenda: AgendaItem[]; perspectives: string[] } {
  return lang === "en"
    ? { milestones: MILESTONES_2026_EN, agenda: AGENDA_2027_EN, perspectives: PERSPECTIVES_2027_EN }
    : { milestones: MILESTONES_2026, agenda: AGENDA_2027, perspectives: PERSPECTIVES_2027 }
}
