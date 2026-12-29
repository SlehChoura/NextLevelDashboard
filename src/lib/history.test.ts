import { describe, expect, it } from "vitest"
import { appendSnapshot, compareSnapshots, latestDiff, makeSnapshot, MAX_SNAPSHOTS, shortDate } from "./history"
import { dashboardMetrics, industrialisedAgents } from "./dashboardMetrics"
import { SEED_HISTORY, SEED_REPORT } from "./seedData"
import { isLate, openActionsByDueDate, type ActionItem } from "./actions"
import { clearBrowserData } from "./browserData"

describe("chiffres du dashboard", () => {
  it("compte agents, missions, agents utilisables en mission et propales types", () => {
    expect(dashboardMetrics(SEED_REPORT)).toEqual({ agents: 14, missions: 56, ready: 10, propale: 3 })
  })
})

describe("agents industrialisés (colonne K de l'onglet agents)", () => {
  it("liste les agents marqués « Oui », dans l'ordre du fichier", () => {
    const agents = industrialisedAgents(SEED_REPORT)
    expect(agents).toHaveLength(10)
    expect(agents).not.toContain("AI-Powered NIS2 Intelligence & Compliance Assistant")
    expect(agents[0]).toBe("IAM Cleansing Factory")
    expect(agents).toContain("RegWatch")
    expect(agents).not.toContain("The CTI Threat Landscape Scout – Autonomous Threat Landscape Generation")
    expect(agents).not.toContain("The CTI Exposure Scout – Autonomous Attack Surface Intelligence")
  })

  it("renvoie une liste vide si le fichier n'a pas la colonne", () => {
    const template = { ...SEED_REPORT.template, criteria: SEED_REPORT.template.criteria.filter((c) => !/industrialis/i.test(c.label)) }
    expect(industrialisedAgents({ ...SEED_REPORT, template })).toEqual([])
  })
})

describe("historique des mises à jour", () => {
  const diff = compareSnapshots(SEED_HISTORY[0], SEED_HISTORY[1])
  const oct14 = compareSnapshots(SEED_HISTORY[1], SEED_HISTORY[2])
  const latest = latestDiff(SEED_HISTORY)!
  const byId = (changes: { objective: { id: string }; from: number; to: number }[]) =>
    Object.fromEntries(changes.map((c) => [c.objective.id, [c.from, c.to]]))

  it("compare le fichier du 30/09 à celui du 05/10", () => {
    expect([diff.from, diff.to]).toEqual(["2026-09-30", "2026-10-05"])
    expect(byId(diff.progress)).toEqual({
      certifications_claude: [10, 6],
      agents_industrialises: [8, 9],
      missions_avec_agents: [24, 27],
      description_cicd: [60, 100],
      publication_ai_showcase: [6, 9],
    })
    expect(diff.dashboard).toEqual([])
  })

  it("signale à part les cibles révisées", () => {
    expect(byId(diff.targetRevisions)).toEqual({
      consultants_vibe_coding: [500, 250],
      certifications_claude: [30, 10],
      agents_industrialises: [9, 10],
    })
  })

  it("compare le fichier du 05/10 à celui du 14/10, nouveaux objectifs à part", () => {
    expect([oct14.from, oct14.to]).toEqual(["2026-10-05", "2026-10-14"])
    expect(byId(oct14.progress)).toEqual({
      agents_disponibles: [10, 12],
      agents_industrialises: [9, 8],
      missions_avec_agents: [27, 41],
    })
    expect(oct14.targetRevisions).toEqual([])
    expect(oct14.added.map((a) => [a.objective.id, a.value, a.target])).toEqual([
      ["licences_claude", 0, 23],
      ["demo_ai_showcase", 3, 10],
    ])
    expect(oct14.dashboard.map((c) => [c.label, c.from, c.to])).toEqual([
      ["Agents IA4CYB suivis", 10, 12],
      ["Missions réalisées (somme par agent)", 27, 41],
      ["Agents avec propale type", 1, 3],
    ])
  })

  it("compare le fichier du 14/10 à celui du 21/10", () => {
    const oct21 = compareSnapshots(SEED_HISTORY[2], SEED_HISTORY[3])
    expect([oct21.from, oct21.to]).toEqual(["2026-10-14", "2026-10-21"])
    expect(byId(oct21.progress)).toEqual({ consultants_vibe_coding: [250, 300], agents_industrialises: [8, 9] })
    expect(byId(oct21.targetRevisions)).toEqual({ licences_claude: [23, 25] })
    expect(oct21.added).toEqual([])
    expect(oct21.dashboard.map((c) => [c.label, c.from, c.to])).toEqual([["Agents avec propale type", 3, 5]])
  })

  it("compare le fichier du 29/10 à celui du 11/11 : seules les missions par agent bougent", () => {
    const nov11 = compareSnapshots(SEED_HISTORY[4], SEED_HISTORY[5])
    expect([nov11.from, nov11.to]).toEqual(["2026-10-29", "2026-11-11"])
    expect(nov11.progress).toEqual([])
    expect(nov11.targetRevisions).toEqual([])
    expect(nov11.dashboard.map((c) => [c.label, c.from, c.to])).toEqual([["Missions réalisées (somme par agent)", 42, 46]])
  })

  it("compare le fichier du 11/11 à celui du 19/11 : cible des BT Academies et agents utilisables en mission", () => {
    const nov19 = compareSnapshots(SEED_HISTORY[5], SEED_HISTORY[6])
    expect([nov19.from, nov19.to]).toEqual(["2026-11-11", "2026-11-19"])
    expect(nov19.progress).toEqual([])
    expect(byId(nov19.targetRevisions)).toEqual({ bt_academy_transformees: [5, 4] })
    expect(nov19.dashboard.map((c) => [c.label, c.from, c.to])).toEqual([["Agents utilisables en mission", 7, 8]])
  })

  it("compare le fichier du 06/12 à celui du 29/12 : certifications et missions en hausse, agents disponibles revus", () => {
    expect([latest.from, latest.to]).toEqual(["2026-12-06", "2026-12-29"])
    expect(byId(latest.progress)).toEqual({
      certifications_claude: [12, 32],
      agents_disponibles: [14, 12],
      missions_avec_agents: [52, 56],
    })
    expect(latest.targetRevisions).toEqual([])
    expect(latest.dashboard.map((c) => [c.label, c.from, c.to])).toEqual([["Missions réalisées (somme par agent)", 52, 56]])
  })

  it("compare le fichier du 19/11 à celui du 06/12 : nombreux objectifs en progrès, cibles inchangées", () => {
    const dec06 = compareSnapshots(SEED_HISTORY[6], SEED_HISTORY[7])
    expect([dec06.from, dec06.to]).toEqual(["2026-11-19", "2026-12-06"])
    expect(byId(dec06.progress)).toEqual({
      bt_academy_transformees: [1, 3],
      certifications_claude: [6, 12],
      agents_disponibles: [12, 14],
      agents_industrialises: [9, 10],
      missions_avec_agents: [41, 52],
      licences_claude: [23, 27],
      publication_ai_showcase: [9, 10],
      demo_ai_showcase: [3, 6],
    })
    expect(dec06.targetRevisions).toEqual([])
    expect(dec06.dashboard.map((c) => [c.label, c.from, c.to])).toEqual([
      ["Agents IA4CYB suivis", 12, 14],
      ["Missions réalisées (somme par agent)", 46, 52],
      ["Agents utilisables en mission", 8, 10],
      ["Agents avec propale type", 2, 3],
    ])
  })

  it("compare le fichier du 21/10 à celui du 29/10", () => {
    const oct29 = compareSnapshots(SEED_HISTORY[3], SEED_HISTORY[4])
    expect([oct29.from, oct29.to]).toEqual(["2026-10-21", "2026-10-29"])
    expect(byId(oct29.progress)).toEqual({ licences_claude: [0, 23] })
    expect(oct29.targetRevisions).toEqual([])
    expect(oct29.dashboard.map((c) => [c.label, c.from, c.to])).toEqual([
      ["Missions réalisées (somme par agent)", 41, 42],
      ["Agents avec propale type", 5, 2],
    ])
  })

  it("compare aussi les chiffres du dashboard", () => {
    const fewer = { ...SEED_REPORT, rows: SEED_REPORT.rows.slice(0, 9) }
    const d = compareSnapshots(SEED_HISTORY[2], makeSnapshot("2026-10-20", SEED_HISTORY[2].values, SEED_HISTORY[2].targets, fewer))
    expect(d.dashboard.find((c) => c.label === "Agents IA4CYB suivis")).toMatchObject({ from: 12, to: 9 })
  })

  it("garde une seule photo par jour et en limite le nombre", () => {
    const s = (date: string) => ({ ...SEED_HISTORY[1], date })
    expect(appendSnapshot([s("2026-10-01"), s("2026-10-05")], s("2026-10-05")).map((x) => x.date)).toEqual([
      "2026-10-01",
      "2026-10-05",
    ])
    let history = [s("2026-01-01")]
    for (let i = 0; i < MAX_SNAPSHOTS + 5; i += 1) history = appendSnapshot(history, s(`2027-${String(i).padStart(4, "0")}`))
    expect(history).toHaveLength(MAX_SNAPSHOTS)
  })

  it("ne compare rien tant qu'il n'y a qu'une photo", () => {
    expect(latestDiff([SEED_HISTORY[2]])).toBeNull()
    expect(shortDate("2026-10-05")).toBe("05/10")
  })
})

describe("actions en retard", () => {
  const a = (dueDate: string, status: ActionItem["status"] = "in_progress"): ActionItem => ({
    id: dueDate + status,
    title: "t",
    owner: "o",
    objectiveId: "",
    status,
    dueDate,
  })

  it("une action ouverte dont l'échéance est passée est en retard", () => {
    expect(isLate(a("2026-09-30"), "2026-10-05")).toBe(true)
    expect(isLate(a("2026-10-05"), "2026-10-05")).toBe(false)
    expect(isLate(a("2026-09-30", "done"), "2026-10-05")).toBe(false)
    expect(isLate(a(""), "2026-10-05")).toBe(false)
  })

  it("trie les actions ouvertes par échéance, sans échéance en dernier", () => {
    const list = [a(""), a("2026-10-15"), a("2026-09-30", "done"), a("2026-09-30")]
    expect(openActionsByDueDate(list).map((x) => x.dueDate)).toEqual(["2026-09-30", "2026-10-15", ""])
  })
})

describe("effacement des données du navigateur", () => {
  it("n'efface que les clés de l'application", () => {
    const data = new Map([["nld-actions", "1"], ["nld-history", "2"], ["autre-site", "3"]])
    const storage = {
      get length() {
        return data.size
      },
      key: (i: number) => Array.from(data.keys())[i] ?? null,
      removeItem: (k: string) => void data.delete(k),
    } as unknown as Storage
    expect(clearBrowserData(storage)).toBe(2)
    expect(Array.from(data.keys())).toEqual(["autre-site"])
  })
})

describe("appendSnapshot : photos de dates postérieures", () => {
  const s = (date: string) => ({ date, values: {}, targets: {}, dashboard: { agents: 0, missions: 0, ready: 0, propale: 0 } })

  it("garde les photos plus récentes (horloge du poste en retard) et trie par date", () => {
    expect(appendSnapshot([s("2026-10-01"), s("2026-11-11")], s("2026-11-10")).map((x) => x.date)).toEqual([
      "2026-10-01",
      "2026-11-10",
      "2026-11-11",
    ])
  })
})
