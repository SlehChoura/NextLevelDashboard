/**
 * Contenu éditorial de la page « Bilan 2026 » : les temps forts de l'année et les perspectives.
 * Sources : onglets « Old Pilotage », « Actions et pilotage », « Agents IA4CYB » et « Budget 2027 »
 * du classeur de pilotage. Les chiffres de la page, eux, sont tirés des données de l'application.
 */

export interface Milestone {
  /** Période affichée (mois ou bimestre). */
  period: string
  title: string
  items: string[]
}

export const MILESTONES_2026: Milestone[] = [
  {
    period: "Juin – juillet",
    title: "Les fondations",
    items: [
      "Concours DAIS : 5 agents développés par les équipes (Benchmark Builder, CTI, NIS2, Security Design Reviewer, Deliverable Purifier)",
      "Accès aux outils de développement (Claude Code) et protocole de création des clés API",
      "Premiers agents déployés : Crisis Maker, pentest web et analyse des données d'identité",
      "Création du canal de la communauté AI for CYB Makers et d'une page de présentation des cas d'usage",
    ],
  },
  {
    period: "Septembre",
    title: "La montée en compétences",
    items: [
      "Formations IA intégrées à la Cyber Academy et à Workday",
      "Consultants Cyber formés au vibe coding",
      "Chaîne CI/CD documentée",
      "Premier point de suivi du pilotage (30/09)",
    ],
  },
  {
    period: "Octobre",
    title: "La visibilité",
    items: [
      "Agents AI4CYB publiés sur AI Showcase (06/10)",
      "Guide d'utilisation de la chaîne CI/CD (06/10)",
      "Nouvelles fonctionnalités déployées sur Parallax (19/10)",
      "Critères d'industrialisation définis et actions prioritaires fixées pour chaque agent (20/10)",
      "Licences Claude Code attribuées à la communauté (31/10)",
    ],
  },
  {
    period: "Novembre",
    title: "L'adoption",
    items: [
      "Démos des agents testées (10/11)",
      "Agents présentés aux BT et au DI Day (30/11)",
      "Nouveau statut « Utilisable en mission opérationnelle » pour suivre l'usage réel",
      "Agents industrialisés vérifiés un par un (25/11)",
    ],
  },
  {
    period: "Décembre",
    title: "Les objectifs atteints",
    items: [
      "Objectif de 10 agents industrialisés atteint",
      "Cible de 50 missions utilisant nos agents dépassée",
      "10 agents publiés sur AI Showcase",
      "Formations EBIOS RM (04/12) et NIS 2 (15/12) appuyées sur nos agents",
    ],
  },
]

/** Chantiers annoncés pour 2027 (hors objectifs du pilotage encore ouverts, ajoutés automatiquement). */
export const PERSPECTIVES_2027 = [
  "Cadrer le budget 2027 de la communauté (événements, développement, tokens, machines), objectif 20 janvier",
  "Industrialiser l'agent de renseignement sur la menace (CTI) au premier trimestre",
  "Établir les règles de protection des données pour les agents en mission",
  "Faire grandir le catalogue avec les nouvelles initiatives de la communauté",
]
