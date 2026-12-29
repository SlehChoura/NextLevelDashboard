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
      "Concours DAIS : 5 agents développés par les équipes (Benchmark Builder, CTI, NIS 2, Security Design Reviewer, Deliverable Purifier)",
      "Accès aux outils de développement (Claude Code) et protocole de création des clés API",
      "Premiers agents déployés : CrisisMaker, pentest web et analyse des données d'identité",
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
      "32 certifications Claude obtenues, trois fois la cible",
      "Formations EBIOS RM (04/12) et NIS 2 (15/12) appuyées sur nos agents",
    ],
  },
]

export interface AgendaItem {
  /** Échéance affichée (« 15 janvier », « 1er trimestre »). */
  when: string
  items: string[]
}

/**
 * Premiers rendez-vous de 2027. Sources : échéances de l'onglet « Actions » (15/01, 20/01, 31/01) et
 * prochaines étapes des agents ; les titres sont réécrits pour être lus par la direction.
 */
export const AGENDA_2027: AgendaItem[] = [
  {
    when: "15 janvier",
    items: ["Besoins budgétaires 2027 de la communauté", "Règles de protection des données en mission", "Nouvelles vidéos des agents", "Dashboard de pilotage automatisé"],
  },
  { when: "20 janvier", items: ["Budget 2027 de la communauté"] },
  { when: "31 janvier", items: ["Guidelines de secure vibe coding centralisées", "Liste des prochains cas d'usage à développer"] },
  { when: "1er trimestre", items: ["Agent de renseignement sur la menace (CTI) industrialisé"] },
]

/** Ambitions pour 2027 (hors objectifs du pilotage encore ouverts, ajoutés automatiquement). */
export const PERSPECTIVES_2027 = [
  "Donner à chaque agent un cadre clair de protection des données, pour l'utiliser plus vite en mission",
  "Compléter les modes démo et les propositions commerciales types, pour montrer et vendre plus d'agents",
  "Faire grandir le catalogue avec les nouvelles initiatives de la communauté",
]
