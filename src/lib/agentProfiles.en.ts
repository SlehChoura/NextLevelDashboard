import type { Lang } from "../i18n"
import type { AgentProfile } from "./agentProfiles"

/**
 * Version anglaise des fiches agents (`agentProfiles.ts`), par référence de cas d'usage. Seuls les
 * textes rédigés sont traduits : porteur, équipe, liens et clés de reconnaissance restent ceux de la
 * fiche française.
 */
type ProfileText = Pick<AgentProfile, "description" | "tags" | "done" | "next" | "bt" | "priority" | "source">

export const AGENT_PROFILES_EN: Record<string, ProfileText> = {
  UC7: {
    source: "Internal",
    description:
      "Unblocks IGA projects held back by poor-quality identity data and undocumented transformation rules. From a raw extract (Active Directory, Workday, Entra ID, HRIS), the agent infers the structure and the derivation rules actually applied, flags inconsistencies and produces a detailed data quality report. Weeks of manual investigation become a few minutes of analysis, entirely on-premise: no identity data leaves the client's environment.",
    tags: ["Identity", "Data quality"],
    done: [
      "Processing times optimised",
      "Published on AI Showcase",
      "Presentation video produced",
      "User guide available on GitLab",
      "Presented at DI Day (30/11)",
    ],
    next: [
      "Visual redesign to align with the Wavestone AI4CYB template",
      "Video v2",
      "New feature in development: complex links and management between identities",
      "Compare several identity files (only one file analysed for now)",
    ],
    bt: "DI",
  },
  UC8: {
    source: "Internal",
    description:
      "Wavestone platform for designing crisis management exercises. It makes it possible to quickly create immersive, realistic simulations by generating multi-format content, while being able to rely on the client's own AI models in a secure environment that meets its governance and security requirements.",
    tags: ["Crisis simulation", "Governance"],
    done: [
      "CrisisMaker V2 delivered",
      "First keys distributed for testing in a client environment",
      "Several fixes delivered",
      "SharePoint v1 delivered",
      "Key tracking table created",
      "Business case production started",
    ],
    next: [
      "Deliver V3: multi-user support and remote synchronisation for observers",
      "Presentation workshop for the BT Academy planned for January 2027",
      "Study integration into the ongoing crisis management training",
    ],
    bt: "CTC/CDR (BT Academy)",
  },
  UC9: {
    source: "Internal",
    description:
      "Agentic system that speeds up EBIOS RM risk analyses and automatically generates structured deliverables from the engagement's data and documents.",
    tags: ["Risk analysis", "EBIOS RM"],
    done: [
      "New target architecture delivered on the AI Lab",
      "Business case finalised",
      "V2 specifications finalised (IEC, language option)",
      "V1 bis delivered, testing in progress",
      "EBIOS RM training delivered (04/12)",
    ],
    next: [
      "Deploy the target architecture to production (via Parallax)",
      "Start V2 development (English / French version)",
      "Add a demo mode",
    ],
    bt: "CTC/CDR",
    priority: "Demo mode and adding the agent to Parallax",
  },
  UC6: {
    source: "Internal / public vote",
    description:
      "AI-assisted workflow that speeds up web application penetration tests while ensuring a high level of confidentiality and control. It handles repetitive tasks so that pentesters can focus on complex, high-value activities.",
    tags: ["Pentest", "Web security"],
    done: ["Tool deployed and used on engagements (20 engagements)"],
    next: [
      "Fix minor issues to keep the tool usable",
      "Move to the Crosswind platform as soon as it is available",
    ],
    bt: "AIR",
    priority: "Waiting for Crosswind",
  },
  UC1: {
    source: "DAIS",
    description:
      "Simplifies running a CyberBench engagement by automatically filling in the audit questionnaire from workshop discussions. The agent also speeds up the production of results benchmarked against the Wavestone benchmark and provides a detailed analysis of the assessed company's strengths and weaknesses.",
    tags: ["Audit", "Benchmark"],
    done: [
      "Two agents created: one uses audio recordings, the other eases the read-outs",
      "Solution presentation formalised",
      "POC carried out on a client environment and internal data",
      "Agent presentation video",
      "Released to production",
    ],
    next: [
      "Improvements based on feedback from client engagements",
      "Training materials updated",
      "Portability to client environments",
    ],
    bt: "CISO Transfo",
    priority: "Adding the agent to Parallax",
  },
  UC2: {
    source: "DAIS",
    description:
      "Autonomously generates a threat landscape from cyber threat intelligence (CTI) sources. The project continues as an EPITA final-year project supervised by the CTI offering and the AI BU.",
    tags: ["Threat intelligence", "CTI"],
    done: [
      "First POC with a working pipeline",
      "Project documented in the GitHub repository (installation and usage)",
    ],
    next: [
      "Test the integration of OpenCTI (Wavestone intelligence base) into the agent, with the EPITA students",
      "Improve source quality and architecture (EPITA project ends late February)",
      "Industrialised version expected in Q1 2027",
    ],
    bt: "CTC/CDR",
    priority: "Restructure the team",
  },
  UC3: {
    source: "DAIS",
    description:
      "Agent that links cybersecurity regulations such as NIS 2, DORA and ISO 27001. It automatically identifies matches between requirements, highlights compliance gaps and shows what can be reused from one framework to another, speeding up compliance projects by sharply reducing manual effort.",
    tags: ["Compliance", "Requirements"],
    done: [
      "Agent features developed",
      "Demo video",
      "Documentation: pitch and technical process",
    ],
    next: ["Finalise V2 (development and platform), designed as a support tool for consultants"],
    bt: "CTC",
    priority: "Development resumed",
  },
  UC4: {
    source: "DAIS",
    description:
      "SAM (Security Advisor Mate) is a Security by Design assistant. It guides project teams at every phase of the lifecycle, explains what is expected of them and when to involve the Cyber team. It can review architecture documents (compliance report and comments inserted into the Word file), turn vulnerability scans into a prioritised, contextualised remediation plan, or review the cyber clauses of contracts.",
    tags: ["Security by Design", "Advisory"],
    done: [
      "Tool developed",
      "Demos on AI Showcase",
      "Reference slide",
      "Tool pitch",
      "Regular presentations to the PIC BT and the BT Academy",
      "4 engagements under way with the application",
    ],
    next: [
      "Finalise 2 proposals to deploy the application at the client",
      "Client pitches planned for January",
      "Add a dashboard / KPI view",
      "Have the application tested (pentest)",
      "Assess the need for application signing and its ongoing maintenance",
    ],
    bt: "CDR / PIC (BT Academy)",
    priority: "January client pitches",
  },
  UC5: {
    source: "DAIS",
    description:
      "Automatically anonymises engagement deliverables so that they can be fed back into the knowledge base (KM). A use case reserved for the Wavestone environment, which can be shown to clients to demonstrate Wavestone's commitment to the confidentiality of their data.",
    tags: ["Anonymisation", "Knowledge management"],
    done: [
      "Main features developed (new features in progress)",
      "Demo videos",
      "Reference slide and tool presentation",
    ],
    next: [
      "Redevelop the tool in the CYB environment in BYOM (“Bring Your Own Model”) mode, removing its dependency on the CTO",
      "Team working on the redevelopment in January",
    ],
    bt: "All",
    priority: "Redevelopment in BYOM mode",
  },
  UC10: {
    source: "Internal",
    description:
      "Wavestone tool for role mining and identity analysis: data quality checks, identification and mapping of segregation of duties (SoD) rules, role mining campaigns. Everything stays in the browser, with no installation: no data leaves the workstation. AI is only called on to deepen the analysis, on data chosen by the user, who validates every result.",
    tags: ["Identity analysis", "Role mining"],
    done: [
      "Features developed",
      "Marketing video and demo videos",
      "Workday training being validated",
      "Presentation page",
      "Deployed in demonstrator mode",
      "Presented at DI Day (30/11)",
    ],
    next: ["Standard proposal"],
    bt: "DI / Nantes",
    priority: "Standard proposal",
  },
  UC11: {
    source: "Internal",
    description:
      "AI-assisted regulatory watch that tracks the transposition of the NIS 2 directive in 29 European countries. Every week, an autonomous agent reads around 80 official and press sources and submits new developments for expert validation. Features: watch with relevance score and translation, an assistant that answers with source citations, client reports generated in PowerPoint. Extensible to other regulations.",
    tags: ["Regulatory watch", "NIS 2"],
    done: [
      "Complete interface",
      "Published on AI Showcase",
      "Actively used on a client engagement and by other consultants",
      "Included in commercial proposals",
    ],
    next: [
      "Connect the NIS 2 watch comparison file to the tool deployed on Parallax (automatic update)",
      "NIS 2 training (15/12)",
    ],
    bt: "CTC",
  },
  UC12: {
    source: "Internal",
    description:
      "Agent for analysing cloud identities and access (including non-human identities), fed with Entra ID, AWS and GCP data, with a built-in guided-tour demo. Presented to several clients for feedback; consultants already want to use it on engagements.",
    tags: ["Cloud identities"],
    done: [
      "Tool hosted on Parallax",
      "Marketing video",
      "Tutorial built into the tool",
      "Presentation one-slider",
      "Presented at DI Day (30/11) and to the BT (25/11)",
    ],
    next: [
      "Refine the data based on lessons learned and additional logs from IT",
      "Presentation at WDID DI 2027",
    ],
    bt: "DI",
    priority: "Add the last features for the final version",
  },
  UC13: {
    source: "Internal",
    description:
      "From the client's context, cyber threat intelligence (CTI) and the detection rules in place, the agent generates the MITRE ATT&CK heat map of its detection coverage.",
    tags: ["Detection", "MITRE ATT&CK"],
    done: ["V1 available, complete interface"],
    next: ["Demo video", "One-slide presentation of the tool"],
  },
  UC14: {
    source: "Internal",
    description:
      "Steering assistant for a service centre, under development. A new use case for the community: its profile will be completed as the project progresses.",
    tags: ["Steering", "Service centre"],
    done: [],
    next: [],
  },
}

/** Fiche agent dans la langue demandée (textes anglais si disponibles, le reste inchangé). */
export function localizeProfile(profile: AgentProfile, lang: Lang): AgentProfile {
  if (lang !== "en") return profile
  const en = AGENT_PROFILES_EN[profile.code]
  if (!en) return profile
  return {
    ...profile,
    source: en.source,
    description: en.description,
    tags: en.tags,
    done: en.done,
    next: en.next,
    // Champs facultatifs : la version anglaise n'existe que si la française existe.
    bt: profile.bt === undefined ? undefined : (en.bt ?? profile.bt),
    priority: profile.priority === undefined ? undefined : (en.priority ?? profile.priority),
  }
}
