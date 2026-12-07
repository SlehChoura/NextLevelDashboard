import type { Lang } from "../i18n"
import { INITIATIVES, type Initiative } from "./initiatives"

/**
 * Version anglaise des nouvelles initiatives de la communauté (même forme, même ordre, mêmes liens
 * et BT que `initiatives.ts`). Les titres reprennent les noms des outils tels quels.
 */
export const INITIATIVES_EN: Initiative[] = [
  {
    title: "Earshot – local meeting transcription",
    bt: "CDR",
    status: "Available",
    description:
      "Transcribes an application's audio (Teams, Zoom…) live and locally with Whisper, shows real-time subtitles, picks up speaker names from Teams and files each session under its calendar event. No data is sent to the cloud. Use case: minutes of interviews and workshops.",
    url: "https://github.com/Bouliw/earshot",
  },
  {
    title: "Vigie – log analysis mapped to MITRE ATT&CK",
    bt: "CDR",
    status: "Available",
    description:
      "Python blue team tool: reads Windows (EVTX, Sysmon), Linux (auth.log) and macOS logs, applies 36 Sigma rules (including brute force and password spraying correlations) and produces an HTML / JSON report in which every alert is mapped to MITRE ATT&CK, offline or in real time. Complements the MITREMapper agent.",
    url: "https://github.com/Bouliw/vigie",
  },
  {
    title: "doc-indexer – document corpus for AI agents",
    bt: "CDR",
    status: "Available",
    description:
      "Locally converts a folder of documents (scanned PDFs, Word files, photos) into text an AI agent can use, with Apple Vision OCR and incremental updates. Use case: have policies or procedures analysed by AI without the documents leaving the workstation.",
    url: "https://github.com/Bouliw/doc-indexer-macos",
  },
  {
    title: "Architecture Advisor for IAM",
    bt: "DI",
    status: "In progress",
    description:
      "Helps design IAM architectures for AI agents: recommends a target IAM pattern, a protocol stack and the related requirements. Includes a protocol catalogue (with a presentation generated for each protocol), an architecture review checklist and a doctrine generator.",
  },
]

/** Initiatives dans la langue demandée (le français reste la référence pour les tests). */
export function initiatives(lang: Lang): Initiative[] {
  return lang === "en" ? INITIATIVES_EN : INITIATIVES
}
