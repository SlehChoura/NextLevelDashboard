import type { Lang } from "../i18n"
import {
  AGENT_PRINCIPLES,
  CLIENT_NEEDS,
  COMMUNITY_DOCS,
  DEMO_SCENARIOS,
  INDUSTRIALISATION_CRITERIA,
  MATURITY_AXES,
  PATH_COMPARISON,
  VIBE_CHAIN,
  type ChainStep,
  type ClientNeed,
  type CommunityDoc,
  type DemoScenario,
  type Principle,
} from "./pitch"

/**
 * Version anglaise du contenu de la page « Pitch client » (mêmes formes, mêmes identifiants, codes
 * et liens que `pitch.ts`). Les listes sont alignées sur la version française, élément par élément.
 */

export const COMMUNITY_DOCS_EN: CommunityDoc[] = [
  { short: "Choose your path", title: "Vibe-code, yes, but how?", description: "The two paths compared, question by question.", path: "vibecoding-paths.html", icon: "compass" },
  { short: "First agent", title: "Environment and first agent", description: "Tutorial to set up and deploy a first agent.", path: "vibecoding-setup-guide.html", icon: "rocket" },
  { short: "Principles", title: "Agent principles", description: "The design rules shared by all our agents.", path: "agent-principles.html", icon: "shield" },
  { short: "Playbook", title: "Playbook", description: "Concrete examples to go from idea to code.", path: "playbook.html", icon: "book" },
  { short: "Uses of AI", title: "From Copilot to agents", description: "Four ways to use AI, up to the personal agent.", path: "ai-usage-models.html", icon: "layers" },
  { short: "API key", title: "Azure Foundry API key", description: "Connect an agent to the Wavestone tenant's models.", path: "api-key.html", icon: "key" },
  { short: "Costs", title: "Token economics", description: "Budget and track consumption, on engagements or internally.", path: "token-economics.html", icon: "coins" },
  { short: "Catalogue", title: "Our agents", description: "The community's agent catalogue.", path: "our-agents.html", icon: "bot" },
]

export const VIBE_CHAIN_EN: ChainStep[] = [
  {
    id: "poste",
    title: "Wavestone workstation",
    tools: ["VS Code", "Claude Code", "Git"],
    description: "The maker sets up their environment: VS Code, the Claude Code extension (Wavestone licence) and Git.",
    benefit: "Tools approved by Wavestone IT, identical for every maker.",
  },
  {
    id: "parallax",
    title: "Parallax",
    tools: ["Hosting", "Publishing"],
    description: "They request a hosting and publishing environment from Parallax for their future agent.",
    benefit: "Every agent is born in a secure space managed by Wavestone.",
  },
  {
    id: "gitlab",
    title: "GitLab and AWS S3",
    tools: ["Wavestone GitLab", "Wavestone AWS S3"],
    description: "Parallax automatically creates a code repository on the Wavestone GitLab and an S3 storage space on a Wavestone-managed AWS account.",
    benefit: "The code is versioned, shared and maintainable by other makers.",
  },
  {
    id: "vibe",
    title: "Vibe coding",
    tools: ["Claude Code", "Commits", "Automatic deployment"],
    description: "The maker codes with Claude Code and pushes regularly to GitLab: automations update the published agent with every change.",
    benefit: "Iterations in hours rather than weeks, with no manual release step.",
  },
  {
    id: "sso",
    title: "Wavestone SSO",
    tools: ["Authentication", "Controlled access"],
    description: "The published agent can only be accessed after authenticating through the Wavestone SSO.",
    benefit: "No one uses an agent without being identified.",
  },
  {
    id: "foundry",
    title: "Azure Foundry",
    tools: ["Wavestone Azure tenant", "Models hosted in Europe"],
    description: "For an engagement, the agent is connected to models hosted on the Wavestone Azure tenant, in Europe, with cost tracking (FinOps).",
    benefit: "Your data stays within a controlled framework: it is the only path authorised for client data.",
  },
]

export const PATH_COMPARISON_EN: { question: string; personal: string; makers: string }[] = [
  { question: "Method", personal: "Open an AI tool and iterate, with no prerequisites.", makers: "The community's practices and tools, already in place." },
  { question: "Development tool", personal: "Any tool, for a PoC.", makers: "VS Code and Claude Code, approved by Wavestone IT." },
  { question: "Source code", personal: "A personal GitHub, outside Wavestone.", makers: "The Wavestone GitLab, administered and secured." },
  { question: "Going live", personal: "A public host (GitHub Pages, Vercel…).", makers: "Parallax, behind the Wavestone SSO, updated with every push." },
  { question: "Models and data", personal: "Dummy data only, never client data.", makers: "Wavestone Azure Foundry (Europe): client data authorised." },
]

export const AGENT_PRINCIPLES_EN: Principle[] = [
  {
    icon: "shield",
    title: "Your data stays within the framework",
    description: "Client data only goes through the models of the Wavestone Azure tenant, hosted in Europe. Several agents even process everything locally, on the workstation.",
  },
  {
    icon: "user",
    title: "AI proposes, the expert validates",
    description: "Each agent equips a consultant: results are reviewed and validated by a cyber expert before they reach you.",
  },
  {
    icon: "badge",
    title: "Approved tools",
    description: "A single environment, VS Code and Claude Code, approved by Wavestone IT and shared by all makers.",
  },
  {
    icon: "git",
    title: "Maintainable code",
    description: "All the code lives on the Wavestone GitLab: an agent can be taken over, fixed and enhanced by other makers.",
  },
  {
    icon: "lock",
    title: "Controlled access",
    description: "Agents are published on Parallax, behind the Wavestone SSO, and updated automatically.",
  },
  {
    icon: "coins",
    title: "Costs under control",
    description: "Model consumption is tracked (FinOps) and budgeted, on engagements and internally alike.",
  },
]

export const INDUSTRIALISATION_CRITERIA_EN = [
  "Functional, deployable agent, in its final version, in a client environment",
  "Agent published on Parallax",
  "Agent published on AI Showcase",
  "Demo mode and user guide available",
  "Standard proposal",
]

export const MATURITY_AXES_EN: { axis: string; levels: { score: string; label: string }[] }[] = [
  {
    axis: "Portability",
    levels: [
      { score: "0%", label: "Local application" },
      { score: "50%", label: "Usable on a Wavestone workstation" },
      { score: "100%", label: "Usable in a client environment" },
    ],
  },
  {
    axis: "Documentation",
    levels: [
      { score: "25%", label: "A few description documents" },
      { score: "50%", label: "Fact sheet and demo" },
      { score: "75%", label: "Full presentation deck, usable for pitching" },
      { score: "100%", label: "Presentation and governance website for the agent" },
    ],
  },
  {
    axis: "Training",
    levels: [
      { score: "25%", label: "Presentation deck" },
      { score: "50%", label: "Getting-started demo" },
      { score: "75%", label: "Getting-started guide with guidelines" },
      { score: "100%", label: "Trainers identified, training sessions launched" },
    ],
  },
  {
    axis: "Community",
    levels: [
      { score: "25%", label: "Team in place" },
      { score: "50%", label: "Teams channel to run the community" },
      { score: "75%", label: "Mailing list or point of contact" },
      { score: "100%", label: "Community actively run" },
    ],
  },
  {
    axis: "Ready to market",
    levels: [
      { score: "25%", label: "Business case identified" },
      { score: "50%", label: "Ready to be presented and sold" },
      { score: "75%", label: "Tested on a client engagement" },
      { score: "100%", label: "Industrialised, like a standard engagement" },
    ],
  },
]

/** Thèmes des agents en anglais (le thème français de AGENT_THEMES reste la clé). */
export const THEME_LABELS_EN: Record<string, string> = {
  Identité: "Identity",
  "Conformité et risques": "Compliance and risk",
  "Audit et tests d'intrusion": "Audit and penetration testing",
  "Gestion de crise": "Crisis management",
  "Renseignement sur la menace": "Threat intelligence",
  "Gestion des connaissances": "Knowledge management",
  "Pilotage des services": "Service management",
  Autres: "Other",
}

export const DEMO_SCENARIOS_EN: DemoScenario[] = [
  {
    code: "UC4",
    name: "Security Design Reviewer (SAM)",
    tagline: "Your Security by Design assistant, at every phase of your projects.",
    audience: "IT departments, project managers and cyber teams",
    highlights: ["Architecture review in minutes", "Prioritised remediation plan", "Review of cyber clauses"],
    url: "https://sam-webapp-179255767007.europe-west1.run.app/demo",
    internal: false,
    steps: [
      {
        title: "A guide at every project phase",
        feature: "SAM tells the project team what is expected of them in terms of security at each phase of the lifecycle, and when to involve the cyber team.",
        benefit: "Security fits the pace of the project, without slowing it down.",
      },
      {
        title: "Automated architecture review",
        feature: "From an architecture document, SAM produces a compliance report and inserts its comments directly into the Word file.",
        benefit: "Days of review cut down to a few minutes, in the format your teams already use.",
      },
      {
        title: "Vulnerabilities, finally prioritised",
        feature: "SAM turns a vulnerability scan report into a prioritised, contextualised remediation plan.",
        benefit: "Your teams deal first with what really matters for the project.",
      },
      {
        title: "Contracts under scrutiny",
        feature: "SAM reviews the cyber clauses of a contract and flags gaps against your requirements.",
        benefit: "The same assistant covers both the technical and the contractual side.",
      },
      {
        title: "Deployable in your environment",
        feature: "SAM can be deployed in your environment, and every result is still validated by your experts.",
        benefit: "An accelerator for your teams, under the control of your cyber function.",
      },
    ],
  },
  {
    code: "UC8",
    name: "CrisisMaker",
    tagline: "Immersive, realistic crisis exercises, designed in record time.",
    audience: "CISOs, crisis units and executive management",
    highlights: ["Multi-format content", "Compatible with your AI models"],
    url: "https://internal.w-cyberlab.com/DXEPHV/default/",
    internal: true,
    steps: [
      {
        title: "A scenario tailored to your organisation",
        feature: "CrisisMaker starts from your sector, your organisation and the chosen threat (ransomware, data leak…).",
        benefit: "An exercise that reflects your reality, not a generic scenario.",
      },
      {
        title: "Content generated in minutes",
        feature: "The platform generates the exercise injects: emails, press articles, messages, calls.",
        benefit: "Weeks of preparation cut down to a few hours.",
      },
      {
        title: "A controlled timeline",
        feature: "The exercise run is visible minute by minute and can be adjusted live.",
        benefit: "You stay in control of the pace and intensity of the crisis.",
      },
      {
        title: "Your data stays with you",
        feature: "CrisisMaker can rely on your own AI models, in a secure environment that complies with your governance.",
        benefit: "No trade-off between realism and confidentiality.",
      },
    ],
  },
]

const CLIENT_NEEDS_EN: ClientNeed[] = [
  {
    code: "UC8",
    question: "Are we ready to live through a cyber crisis?",
    answer: "Designs immersive crisis exercises and generates their content: emails, press articles, messages, calls.",
    gain: "Weeks of preparation cut down to a few hours, with your own AI models if you wish.",
  },
  {
    code: "UC6",
    question: "Would our web applications withstand an attack?",
    answer: "Takes on the repetitive tasks of a web penetration test, with a high level of confidentiality.",
    gain: "Pentesters spend their time on complex attacks, where the value lies.",
  },
  {
    code: "UC4",
    question: "How do we build security into every project?",
    answer: "Guides project teams through each phase, and reviews architecture documents and the cyber clauses in contracts.",
    gain: "A compliance report, and a prioritised remediation plan built from your vulnerability scans.",
  },
  {
    code: "UC9",
    question: "How can we run our risk analyses faster?",
    answer: "Speeds up EBIOS RM analyses using the engagement's data and documents.",
    gain: "Structured deliverables, generated automatically and then reviewed by an expert.",
  },
  {
    code: "UC1",
    question: "Where do we stand compared with others?",
    answer: "Fills in the audit questionnaire from workshop discussions, then compares your results with the Wavestone benchmark.",
    gain: "A detailed analysis of your strengths and weaknesses, delivered sooner.",
  },
  {
    code: "UC11",
    question: "How do we track NIS 2 across all our countries?",
    answer: "Reads around 80 official and press sources every week on how NIS 2 is transposed in 29 European countries.",
    gain: "Updates validated by experts, and reports ready to present.",
  },
  {
    code: "UC7",
    question: "Is our identity data slowing down our IAM projects?",
    answer: "Works out the structure and rules actually applied in your Active Directory, Workday, Entra ID or HR extracts.",
    gain: "Weeks of investigation become a few minutes, and no data leaves your environment.",
  },
  {
    code: "UC10",
    question: "Are our access rights consistent?",
    answer: "Checks identity quality, maps segregation of duties and runs role mining campaigns.",
    gain: "Everything stays in the browser: nothing to install, and no data leaves the workstation.",
  },
  {
    code: "UC12",
    question: "Who has access to our cloud, humans and machines?",
    answer: "Analyses cloud identities and access, including non-human identities.",
    gain: "A single reading of your Entra ID, AWS and GCP data.",
  },
  {
    code: "UC13",
    question: "What do we really detect?",
    answer: "Combines your context, threat intelligence and your detection rules.",
    gain: "A MITRE ATT&CK map of your coverage, showing where to strengthen detection.",
  },
]

export interface PitchContent {
  communityDocs: CommunityDoc[]
  vibeChain: ChainStep[]
  pathComparison: { question: string; personal: string; makers: string }[]
  agentPrinciples: Principle[]
  industrialisationCriteria: string[]
  /** Mêmes axes et même ordre que MATURITY_AXES (l'axe français sert à retrouver la colonne). */
  maturityAxes: { axis: string; levels: { score: string; label: string }[] }[]
  demoScenarios: DemoScenario[]
  clientNeeds: ClientNeed[]
}

const PITCH_FR: PitchContent = {
  communityDocs: COMMUNITY_DOCS,
  vibeChain: VIBE_CHAIN,
  pathComparison: PATH_COMPARISON,
  agentPrinciples: AGENT_PRINCIPLES,
  industrialisationCriteria: INDUSTRIALISATION_CRITERIA,
  maturityAxes: MATURITY_AXES,
  demoScenarios: DEMO_SCENARIOS,
  clientNeeds: CLIENT_NEEDS,
}

const PITCH_EN: PitchContent = {
  communityDocs: COMMUNITY_DOCS_EN,
  vibeChain: VIBE_CHAIN_EN,
  pathComparison: PATH_COMPARISON_EN,
  agentPrinciples: AGENT_PRINCIPLES_EN,
  industrialisationCriteria: INDUSTRIALISATION_CRITERIA_EN,
  maturityAxes: MATURITY_AXES_EN,
  demoScenarios: DEMO_SCENARIOS_EN,
  clientNeeds: CLIENT_NEEDS_EN,
}

/** Contenu éditorial du pitch dans la langue demandée. */
export function pitchContent(lang: Lang): PitchContent {
  return lang === "en" ? PITCH_EN : PITCH_FR
}

/** Libellé affiché d'un thème d'agent (le thème français reste la clé des icônes et motifs). */
export function themeLabel(theme: string, lang: Lang): string {
  return lang === "en" ? (THEME_LABELS_EN[theme] ?? theme) : theme
}
