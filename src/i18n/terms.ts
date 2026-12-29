import type { Lang } from "./index"

/**
 * Libellés du fichier de suivi (en-têtes de colonnes, statuts, réponses Oui/Non, chiffres du
 * dashboard) et leur traduction anglaise. Les clés sont comparées sans accents ni casse.
 */
const TERMS_EN: Record<string, string> = {
  // Colonnes de l'onglet « Agents IA4CYB »
  "nos agents ai4cyb": "Our AI4CYB agents",
  status: "Status",
  statut: "Status",
  portabilite: "Portability",
  documentation: "Documentation",
  formation: "Training",
  communaute: "Community",
  "ready to market": "Ready to market",
  "propale type": "Standard proposal",
  "nombre de missions realisees": "Engagements delivered",
  "publication dans le showcase ai": "Published on AI Showcase",
  "agent industrialise": "Industrialised agent",
  "element suivi": "Tracked item",
  // Statuts et réponses
  "utilisable en mission operationnelle": "Usable in live engagements",
  "en developpement": "In development",
  "deployable en contexte client": "Deployable in client context",
  "presentable en contexte client": "Presentable in client context",
  oui: "Yes",
  non: "No",
  "en cours": "In progress",
  "n/a": "N/A",
  // Chiffres du dashboard suivis dans l'historique
  "agents ia4cyb suivis": "AI4CYB agents tracked",
  "missions realisees (somme par agent)": "Engagements delivered (sum per agent)",
  "agents utilisables en mission": "Agents usable in engagements",
  "agents avec propale type": "Agents with a standard proposal",
}

function key(text: string): string {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase()
}

/** Traduit un libellé connu du fichier de suivi ; renvoie le texte tel quel sinon (ou en français). */
export function translateTerm(text: string, lang: Lang): string {
  if (lang !== "en") return text
  return TERMS_EN[key(text)] ?? text
}

/** Pourcentage selon l'usage de la langue : « 85 % » en français (espace insécable), « 85% » en anglais. */
export function formatPercent(value: number | string, lang: Lang): string {
  return lang === "en" ? `${value}%` : `${value}\u00a0%`
}

/** Libellés courts pour les tableaux denses (en-têtes et statuts longs du fichier de suivi). */
const SHORT_TERMS: Record<string, [string, string]> = {
  "nos agents ai4cyb": ["Agent", "Agent"],
  status: ["Statut", "Status"],
  "ready to market": ["Ready to market", "Ready to market"],
  "nombre de missions realisees": ["Missions", "Engagements"],
  "publication dans le showcase ai": ["AI Showcase", "AI Showcase"],
  "agent industrialise": ["Industrialisé", "Industrialised"],
  "propale type": ["Propale type", "Proposal"],
  "utilisable en mission operationnelle": ["Utilisable", "Usable"],
}

/** Version courte d'un libellé connu ; à défaut, sa traduction habituelle. */
export function shortTerm(text: string, lang: Lang): string {
  const short = SHORT_TERMS[key(text)]
  return short ? short[lang === "en" ? 1 : 0] : translateTerm(text, lang)
}
