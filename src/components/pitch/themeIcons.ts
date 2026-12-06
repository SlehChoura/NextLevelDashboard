import { Files, Fingerprint, Globe, Headset, Radar, Scale, Siren, type LucideIcon } from "lucide-react"

/** Icône de chaque thématique d'agent (voir AGENT_THEMES). */
export const THEME_ICONS: Record<string, LucideIcon> = {
  Identité: Fingerprint,
  "Conformité et risques": Scale,
  "Audit et tests d'intrusion": Radar,
  "Gestion de crise": Siren,
  "Renseignement sur la menace": Globe,
  "Gestion des connaissances": Files,
  "Pilotage des services": Headset,
}
