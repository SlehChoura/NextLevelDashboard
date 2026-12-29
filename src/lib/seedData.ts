import type { ParsedSheet } from "./excelImport"
import { buildFromSheet } from "./fixedFormatImport"
import type { ActionItem } from "./actions"
import type { ReportData } from "../types"
import { makeSnapshot, type Snapshot } from "./history"
import { PILOTAGE_OBJECTIVES } from "./pilotage"

/**
 * Données initiales du POC IA4CYB (pilotage, actions, dashboard des agents), reprises du fichier
 * de suivi combiné fourni pour que l'application affiche un état déjà rempli dès le premier
 * chargement, sans import manuel. Un import (page Pilotage) écrase ensuite ces valeurs de départ.
 */

/**
 * Version des données initiales. À incrémenter à chaque mise à jour de ce fichier : les stores
 * persistés (localStorage) s'en servent pour rafraîchir les données initiales déjà enregistrées
 * dans le navigateur d'un visiteur précédent, sans toucher à ce qu'il a lui-même créé.
 */
export const SEED_VERSION = 19

/**
 * Date du fichier de suivi dont sont tirées les valeurs de référence du pilotage : un navigateur
 * qui n'a rien importé depuis reçoit ces valeurs à la place des précédentes.
 */
export const SEED_PILOTAGE_DATE = "2026-12-29"

/**
 * Instant d'intégration du dernier fichier de suivi : un import ou une modification faits avant (même
 * plus tôt le même jour, quand deux versions du fichier se suivent) sont plus anciens que ces données.
 */
export const SEED_REFERENCE_AT = "2026-12-29T21:04:00.000Z"

/** Colonnes de l'onglet "Agents IA4CYB" (première colonne = agent suivi, suivantes = critères). */
export const DASHBOARD_HEADERS = [
  "Nos agents AI4CYB",
  "Status",
  "Portabilité",
  "Documentation",
  "Formation",
  "Communauté",
  "Ready to market",
  "Propale type",
  "Nombre de missions réalisées",
  "Publication dans le showcase AI",
  "Agent industrialisé",
]

/**
 * Fichier du 29/12 (14 agents). Six agents y changent de nom (« Ancien nom devient Nouveau nom ») :
 * seul le nouveau nom est repris, comme le fait l'import ; l'ancien reste affiché sur la fiche de
 * l'agent (voir agentProfiles). Valeurs reprises telles quelles : 10 agents industrialisés, 9 publiés
 * sur AI Showcase (Deliverable Purifier n'y figure plus, alors que le pilotage en compte toujours 10).
 */
export const DASHBOARD_ROWS: unknown[][] = [
  ["IAM Cleansing Factory", "Utilisable en mission opérationnelle", 1, 0.9, 1, 0.5, 0.6, "Non", 1, "Oui", "Oui"],
  ["CrisisMaker", "Utilisable en mission opérationnelle", 1, 1, 0.75, 1, 1, "Non", 17, "Oui", "Oui"],
  ["Risk Analysis Booster", "Utilisable en mission opérationnelle", 1, 0.75, 1, 0.5, 1, "Oui", 3, "Oui", "Oui"],
  ["Crosswinds", "Utilisable en mission opérationnelle", 1, 1, 1, 0.25, 1, "Non", 20, "Oui", "Oui"],
  ["Benchmark Builder", "Utilisable en mission opérationnelle", 0.75, 1, 0.75, 1, 1, "En cours", 2, "Oui", "Oui"],
  [
    "The CTI Threat Landscape Scout – Autonomous Threat Landscape Generation",
    "En développement",
    0.5,
    0.5,
    0,
    0,
    0.25,
    "",
    0,
    "En cours",
    "Non",
  ],
  ["AI-Powered NIS2 Intelligence & Compliance Assistant", "En développement", 0.5, 0.5, 0.25, 0.25, 0.5, "Non", 2, "Oui", "Non"],
  ["Security Design Reviewer", "Utilisable en mission opérationnelle", 1, 1, 1, 0.75, 1, "Oui", 6, "Oui", "Oui"],
  ["The Deliverable Purifier – Automated Anonymization & KM Re-injection", "En développement", "", 1, 1, 0.5, "", "", "", "", "Oui"],
  ["Role Miner", "Utilisable en mission opérationnelle", 1, 0.75, 1, 0.25, 1, "", 2, "Oui", "Oui"],
  ["RegWatch", "Utilisable en mission opérationnelle", 0.5, 1, 1, 0.25, 1, "", 1, "Oui", "Oui"],
  ["WaveWarden", "Utilisable en mission opérationnelle", 1, 1, 1, 0.25, 1, "Oui", 2, "", "Oui"],
  ["MITREMapper", "Utilisable en mission opérationnelle", 1, 0, 0, 0.25, 0.5, "Non", 0, "", "Non"],
  ["Pilot assistant for Service center", "En développement", "", "", "", "", "", "Non", 0, "", "Non"],
]

const dashboardSheet: ParsedSheet = {
  sheetNames: ["Agents IA4CYB"],
  activeSheet: "Agents IA4CYB",
  headers: DASHBOARD_HEADERS,
  rows: DASHBOARD_ROWS,
}

const dashboardBuild = buildFromSheet(dashboardSheet)

/** Id stable (indépendant de {@link buildFromSheet}) pour que le pilotage puisse mettre ce rapport à jour au prochain import global au lieu d'en créer un second. */
export const SEED_REPORT_ID = "seed-agents-ia4cyb"

export const SEED_REPORT: ReportData = {
  id: SEED_REPORT_ID,
  template: dashboardBuild.template,
  meta: { title: "Agents IA4CYB", client: "", author: "", period: "" },
  // Ids de ligne stables (plutôt qu'aléatoires à chaque chargement de l'application).
  rows: dashboardBuild.rows.map((row, i) => ({ ...row, __id: `seed-agent-${i + 1}` })),
  createdAt: "2026-09-01T00:00:00.000Z",
  updatedAt: SEED_REFERENCE_AT,
}

export const SEED_ACTIONS: ActionItem[] = [
  {
    id: "seed-action-1",
    title: "Se synchroniser avec le relais Cyber Academy pour faire évoluer le support et le format",
    owner: "SlehEddine CHOURA",
    objectiveId: "cyber_academy_ia",
    status: "done",
    dueDate: "2026-09-30",
  },
  {
    id: "seed-action-2",
    title: "Former les consultants Cyber au vibe coding",
    owner: "Gérôme BILLOIS",
    objectiveId: "consultants_vibe_coding",
    status: "done",
    dueDate: "2026-09-30",
  },
  {
    id: "seed-action-3",
    title: "Identifier de nouveaux formateurs au vibe coding",
    owner: "SlehEddine CHOURA",
    objectiveId: "consultants_vibe_coding",
    status: "done",
    dueDate: "2026-11-15",
  },
  {
    id: "seed-action-4",
    title: "Suivre le nombre de consultants Cyber certifiés Claude",
    owner: "Anna VALIER",
    objectiveId: "certifications_claude",
    status: "in_progress",
    dueDate: "",
    recurring: true,
  },
  {
    id: "seed-action-5",
    title: "Suivre le nombre d'agents disponibles",
    owner: "Anna VALIER",
    objectiveId: "agents_disponibles",
    status: "in_progress",
    dueDate: "",
    recurring: true,
  },
  {
    id: "seed-action-6",
    title: "Suivre le nombre d'agents industrialisés",
    owner: "Anna VALIER",
    objectiveId: "agents_industrialises",
    status: "in_progress",
    dueDate: "",
    recurring: true,
  },
  {
    id: "seed-action-7",
    title: "Suivre le nombre d'agents utilisés en mission",
    owner: "Anna VALIER",
    objectiveId: "missions_avec_agents",
    status: "in_progress",
    dueDate: "",
    recurring: true,
  },
  {
    id: "seed-action-8",
    title: "Documenter la chaîne CI/CD",
    owner: "Mehdi BOUDJELLA",
    objectiveId: "description_cicd",
    status: "done",
    dueDate: "2026-09-30",
  },
  {
    id: "seed-action-9",
    title: "Rédiger le guide d'utilisation (How to) de la chaîne CI/CD",
    owner: "Mel ENZEN",
    objectiveId: "disponibilite_cicd",
    status: "done",
    dueDate: "2026-09-30",
  },
  {
    id: "seed-action-10",
    title: "Publier les agents AI4CYB sur le site AI Showcase",
    owner: "Tom WILTBERGER",
    objectiveId: "publication_ai_showcase",
    status: "done",
    dueDate: "2026-10-06",
  },
  {
    id: "seed-action-11",
    title: "Rédiger la description et le guide d'utilisation de la chaîne CI/CD",
    owner: "Mel ENZEN",
    objectiveId: "description_cicd",
    status: "done",
    dueDate: "2026-10-06",
  },
  {
    id: "seed-action-12",
    title: "Centraliser les guidelines de secure vibe coding",
    owner: "Mel ENZEN",
    objectiveId: "guidelines_cicd",
    status: "in_progress",
    dueDate: "2027-01-31",
  },
  {
    id: "seed-action-13",
    title: "Ajouter un mode démo aux agents AI4CYB",
    owner: "SlehEddine CHOURA",
    objectiveId: "demo_ai_showcase",
    status: "done",
    dueDate: "2026-11-12",
  },
  {
    id: "seed-action-14",
    title: "Identifier les bénéficiaires et piloter l'attribution des licences Claude Code de la communauté AI4CYB Makers",
    owner: "SlehEddine CHOURA",
    objectiveId: "licences_claude",
    status: "done",
    dueDate: "2026-10-31",
  },
  {
    id: "seed-action-15",
    title: "Vérifier les critères d'industrialisation des agents et accompagner les équipes pour les atteindre",
    owner: "Anna VALIER",
    objectiveId: "agents_industrialises",
    status: "done",
    dueDate: "2026-10-20",
  },
  {
    id: "seed-action-16",
    title: "Déployer les nouvelles fonctionnalités sur Parallax",
    owner: "Arnaud PETICOL",
    objectiveId: "description_cicd",
    status: "done",
    dueDate: "2026-10-19",
  },
  {
    id: "seed-action-17",
    title: "Établir les actions prioritaires de chaque agent",
    owner: "Anna VALIER",
    objectiveId: "agents_industrialises",
    status: "done",
    dueDate: "2026-10-20",
  },
  {
    id: "seed-action-18",
    title: "Définir les besoins budgétaires 2027 de la communauté AI4CYB Makers",
    owner: "SlehEddine CHOURA",
    objectiveId: "",
    status: "todo",
    dueDate: "2027-01-15",
  },
  {
    id: "seed-action-19",
    title: "Recenser les bénéficiaires des licences Claude Code",
    owner: "Anna VALIER",
    objectiveId: "licences_claude",
    status: "done",
    dueDate: "2026-10-22",
  },
  {
    id: "seed-action-20",
    title: "Contacter les relais Learning des BT",
    owner: "Anna VALIER",
    objectiveId: "bt_academy_transformees",
    status: "done",
    dueDate: "2026-10-28",
  },
  {
    id: "seed-action-21",
    title: "Identifier les prochains BT Days",
    owner: "Anna VALIER",
    objectiveId: "bt_academy_transformees",
    status: "done",
    dueDate: "2026-10-31",
  },
  {
    id: "seed-action-22",
    title: "Constituer le backlog des cas d'usage à développer en vibe coding (backlog DAIS et travaux des BT)",
    owner: "Anna VALIER",
    objectiveId: "agents_disponibles",
    status: "in_progress",
    dueDate: "2027-01-31",
  },
  {
    id: "seed-action-23",
    title: "Contacter les porteurs de formation des BT",
    owner: "Anna VALIER",
    objectiveId: "bt_academy_transformees",
    status: "done",
    dueDate: "2026-12-31",
  },
  {
    id: "seed-action-24",
    title: "Tester les démos des agents",
    owner: "Anna VALIER",
    objectiveId: "agents_disponibles",
    status: "done",
    dueDate: "2026-11-10",
  },
  {
    id: "seed-action-25",
    title: "Slides DI day",
    owner: "Anna VALIER",
    objectiveId: "bt_academy_transformees",
    status: "done",
    dueDate: "2026-11-25",
  },
  {
    id: "seed-action-26",
    title: "Prépa 12 nov",
    owner: "Anna VALIER",
    objectiveId: "agents_disponibles",
    status: "done",
    dueDate: "2026-11-12",
  },
  {
    id: "seed-action-27",
    title: "Vérifier agents industrialisés/prêt pour client",
    owner: "Anna VALIER",
    objectiveId: "agents_disponibles",
    status: "done",
    dueDate: "2026-11-25",
  },
  {
    id: "seed-action-28",
    title: "Décrire les règles de protection des données",
    owner: "Anna VALIER",
    objectiveId: "missions_avec_agents",
    status: "todo",
    dueDate: "2027-01-15",
  },
  {
    id: "seed-action-29",
    title: "Budget",
    owner: "Anna VALIER",
    objectiveId: "",
    status: "in_progress",
    dueDate: "2027-01-20",
  },
  {
    id: "seed-action-30",
    title: "Automatisation dashboard",
    owner: "Anna VALIER",
    objectiveId: "agents_disponibles",
    status: "in_progress",
    dueDate: "2027-01-15",
  },
  {
    id: "seed-action-31",
    title: "Créer une liste de critères d'usecases pour les DAIS",
    owner: "Anna VALIER",
    objectiveId: "",
    status: "done",
    dueDate: "2026-12-09",
  },
  {
    id: "seed-action-32",
    title: "Récupérer les vidéos mises à jour des agents",
    owner: "Anna VALIER",
    objectiveId: "agents_industrialises",
    status: "in_progress",
    dueDate: "2027-01-15",
  },
]

const referenceValues = Object.fromEntries(PILOTAGE_OBJECTIVES.map((o) => [o.id, o.defaultCurrent]))
const referenceTargets = Object.fromEntries(PILOTAGE_OBJECTIVES.map((o) => [o.id, o.target]))

/** Objectifs apparus dans le fichier du 14/10 : absents des photos précédentes. */
const ADDED_ON_2026_10_14 = ["licences_claude", "demo_ai_showcase"]
const without = (record: Record<string, number>, ids: string[]) =>
  Object.fromEntries(Object.entries(record).filter(([id]) => !ids.includes(id)))

/** Valeurs du pilotage des fichiers du 29/10, du 11/11 et du 19/11 (avant celui du 06/12). */
const values1119 = {
  ...referenceValues,
  bt_academy_transformees: 1,
  certifications_claude: 6,
  agents_disponibles: 12,
  agents_industrialises: 9,
  missions_avec_agents: 41,
  licences_claude: 23,
  publication_ai_showcase: 9,
  demo_ai_showcase: 3,
  guidelines_cicd: 10,
}
/** Dashboard des agents du fichier du 19/11. */
const dashboard1119 = { agents: 12, missions: 46, ready: 8, propale: 2 }

/** Valeurs du pilotage et dashboard des agents du fichier corrigé du 06/12 (avant celui du 29/12). */
const values1206 = { ...referenceValues, certifications_claude: 12, agents_disponibles: 14, missions_avec_agents: 52, guidelines_cicd: 10 }
const dashboard1206 = { agents: 14, missions: 52, ready: 10, propale: 3 }

/** Cibles jusqu'au fichier du 11/11 : celle des BT Academies valait 5 (ramenée à 4 le 19/11). */
const targets1111 = { ...referenceTargets, bt_academy_transformees: 5 }

const values1005 = {
  ...without(values1119, ADDED_ON_2026_10_14),
  consultants_vibe_coding: 250,
  agents_disponibles: 10,
  agents_industrialises: 9,
  missions_avec_agents: 27,
}
const targets1005 = without(targets1111, ADDED_ON_2026_10_14)
/** Dashboard des agents des fichiers du 30/09 et du 05/10 (10 agents, une propale type). */
const dashboardBefore1014 = { agents: 10, missions: 27, ready: 7, propale: 1 }

const dashboard1111 = { agents: 12, missions: 46, ready: 7, propale: 2 }

/** Dashboard des agents des fichiers du 29/10 et du 11/11 (pilotage identique). */
const dashboard1029 = { agents: 12, missions: 42, ready: 7, propale: 2 }

/** Fichier corrigé du 21/10, avant celui du 29/10. */
const values1021 = { ...values1119, licences_claude: 0 }
const dashboard1021 = { agents: 12, missions: 41, ready: 7, propale: 5 }

/** Fichier corrigé du 14/10, avant celui du 21/10. */
const values1014 = { ...values1021, consultants_vibe_coding: 250, agents_industrialises: 8, missions_avec_agents: 41 }
const targets1014 = { ...targets1111, licences_claude: 23 }
const dashboard1014 = { agents: 12, missions: 41, ready: 7, propale: 3 }

/**
 * Historique initial : les fichiers de suivi du 30/09, du 05/10, du 14/10, du 21/10, du 29/10, du 11/11, du 19/11, du 06/12 et
 * du {@link SEED_PILOTAGE_DATE},
 * pour que « Depuis la dernière mise à jour » montre d'emblée les évolutions (et les cibles révisées).
 */
export const SEED_HISTORY: Snapshot[] = [
  {
    date: "2026-09-30",
    values: {
      ...values1005,
      certifications_claude: 10,
      agents_industrialises: 8,
      missions_avec_agents: 24,
      description_cicd: 60,
      publication_ai_showcase: 6,
    },
    targets: { ...targets1005, consultants_vibe_coding: 500, certifications_claude: 30, agents_industrialises: 9 },
    dashboard: dashboardBefore1014,
  },
  { date: "2026-10-05", values: values1005, targets: targets1005, dashboard: dashboardBefore1014 },
  { date: "2026-10-14", values: values1014, targets: targets1014, dashboard: dashboard1014 },
  { date: "2026-10-21", values: values1021, targets: targets1111, dashboard: dashboard1021 },
  { date: "2026-10-29", values: values1119, targets: targets1111, dashboard: dashboard1029 },
  { date: "2026-11-11", values: values1119, targets: targets1111, dashboard: dashboard1111 },
  { date: "2026-11-19", values: values1119, targets: referenceTargets, dashboard: dashboard1119 },
  { date: "2026-12-06", values: values1206, targets: referenceTargets, dashboard: dashboard1206 },
  makeSnapshot(SEED_PILOTAGE_DATE, referenceValues, referenceTargets, SEED_REPORT),
]
