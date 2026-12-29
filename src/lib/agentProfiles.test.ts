import { describe, expect, it } from "vitest"
import { AGENT_PROFILES, agentDisplayName, findAgentProfile } from "./agentProfiles"
import { SEED_REPORT } from "./seedData"

describe("fiches des agents", () => {
  const names = SEED_REPORT.rows.map((row) => String(row.label ?? ""))

  it("associe une fiche distincte à chaque agent du fichier de suivi", () => {
    const codes = names.map((name) => findAgentProfile(name)?.code)
    expect(codes).not.toContain(undefined)
    expect(new Set(codes).size).toBe(names.length)
  })

  it("reconnaît un agent malgré un nom légèrement différent", () => {
    expect(findAgentProfile("CrisisMaker")?.code).toBe("UC8")
    expect(findAgentProfile("Booster EBIOS RM - Analyse de risques")?.code).toBe("UC9")
    expect(findAgentProfile("Agent inconnu")).toBeUndefined()
  })

  it("retrouve un agent renommé sous son ancien comme sous son nouveau nom", () => {
    expect(findAgentProfile("Web Recon")?.code).toBe("UC6")
    expect(findAgentProfile("Crosswinds")?.code).toBe("UC6")
    expect(findAgentProfile("Kovex devient Role Miner")?.code).toBe("UC10")
    const purifier = findAgentProfile("The Deliverable Purifier")
    expect(agentDisplayName(findAgentProfile("Kovex"), "Kovex")).toBe("Role Miner")
    expect(agentDisplayName(purifier, "The Deliverable Purifier")).toBe("The Deliverable Purifier")
    for (const p of AGENT_PROFILES) if (p.formerName) expect(p.name).toBeTruthy()
  })

  it("ne publie que des liens https", () => {
    for (const p of AGENT_PROFILES) if (p.demoUrl) expect(p.demoUrl).toMatch(/^https:\/\//)
  })
})

describe("initiatives de la communauté", () => {
  it("ont un titre unique, une description et des liens https", async () => {
    const { INITIATIVES } = await import("./initiatives")
    expect(new Set(INITIATIVES.map((i) => i.title)).size).toBe(INITIATIVES.length)
    for (const i of INITIATIVES) {
      expect(i.description.length).toBeGreaterThan(40)
      if (i.url) expect(i.url).toMatch(/^https:\/\//)
    }
  })
})
