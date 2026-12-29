import { useEffect, useMemo } from "react"
import { create } from "zustand"
import { persist } from "zustand/middleware"
import { formatPercent, translateTerm } from "./terms"
import { objectiveText } from "./shared"
import type { PilotageObjective } from "../lib/pilotage"

/**
 * Langue de l'interface (français par défaut, anglais au choix). Le choix est mémorisé dans ce
 * navigateur et peut changer à tout moment : chaque écran lit la langue via {@link useI18n} et se
 * redessine aussitôt.
 *
 * Convention : les textes de l'interface restent écrits en français dans le code, avec leur
 * traduction à côté : `t("Accueil", "Home")`. Les contenus éditoriaux plus longs (pitch, bilan,
 * fiches agents…) ont leur version anglaise dans des fichiers `*.en.ts` de même forme. Les données
 * du fichier de suivi (noms d'agents, titres d'actions, porteurs) ne sont pas traduites ; les
 * libellés connus du modèle (colonnes, statuts, Oui/Non) le sont via {@link translateTerm}.
 */
export type Lang = "fr" | "en"

interface LangState {
  lang: Lang
  setLang: (lang: Lang) => void
}

export const useLangStore = create<LangState>()(
  persist((set) => ({ lang: "fr", setLang: (lang) => set({ lang }) }), { name: "nld-lang" }),
)

/** Langue courante, hors composant React (messages construits dans un hook ou une fonction). */
export function currentLang(): Lang {
  return useLangStore.getState().lang
}

export interface I18n {
  lang: Lang
  /** Locale pour les dates et nombres (`toLocaleDateString(locale)`). */
  locale: "fr-FR" | "en-GB"
  /** Texte de l'interface : la version française, ou l'anglaise si l'anglais est choisi. */
  t: (fr: string, en: string) => string
  /** Libellé connu du fichier de suivi (colonne, statut, Oui/Non…), traduit s'il est connu. */
  term: (text: string) => string
  /** Libellé, description et unité d'un objectif du pilotage dans la langue courante. */
  objective: (o: PilotageObjective) => { label: string; description: string; unit: string; event?: string }
  /**
   * Nombre suivi de son libellé accordé : `n(3, ["action", "actions"], ["action", "actions"])`.
   * Règle française (0 et 1 au singulier) ou anglaise (1 seul au singulier).
   */
  n: (count: number, fr: [string, string], en: [string, string]) => string
  /** Pourcentage : « 85 % » (fr, espace insécable) ou « 85% » (en). */
  percent: (value: number | string) => string
  /** Valeur suivie de son unité : « 14 agents », « 60 % ». */
  quantity: (value: number | string, unit: string) => string
  /** Date « jj/mm/aaaa » (fr) ou « dd/mm/yyyy » (en-GB) à partir d'une date ou d'une chaîne ISO. */
  date: (value: Date | string, options?: Intl.DateTimeFormatOptions) => string
}

export function makeI18n(lang: Lang): I18n {
  const locale = lang === "en" ? "en-GB" : "fr-FR"
  return {
    lang,
    locale,
    t: (fr, en) => (lang === "en" ? en : fr),
    term: (text) => translateTerm(text, lang),
    objective: (o) => objectiveText(o, lang),
    n: (count, fr, en) => {
      const [singular, plural] = lang === "en" ? en : fr
      const one = lang === "en" ? Math.abs(count) === 1 : Math.abs(count) < 2
      return `${count} ${one ? singular : plural}`
    },
    percent: (value) => formatPercent(value, lang),
    quantity: (value, unit) => (unit === "%" ? formatPercent(value, lang) : `${value} ${unit}`),
    date: (value, options) => {
      const d = typeof value === "string" ? new Date(value.length === 10 ? `${value}T00:00:00` : value) : value
      return Number.isNaN(d.getTime()) ? String(value) : d.toLocaleDateString(locale, options)
    },
  }
}

/** Outils de traduction pour la langue courante (voir {@link I18n}). */
export function useI18n(): I18n {
  const lang = useLangStore((s) => s.lang)
  return useMemo(() => makeI18n(lang), [lang])
}

/** Tient l'attribut `lang` de la page à jour (lecteurs d'écran, césure, correcteur). */
export function useDocumentLang() {
  const lang = useLangStore((s) => s.lang)
  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])
}
