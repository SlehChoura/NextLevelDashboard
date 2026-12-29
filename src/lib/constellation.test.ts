import { describe, expect, it } from "vitest"
import { agentPortfolio, countMakers, makerKeys } from "./agentPortfolio"
import { AGENT_PROFILES } from "./agentProfiles"
import { layoutConstellation } from "./constellation"
import { SEED_REPORT } from "./seedData"

describe("portefeuille des agents", () => {
  const agents = agentPortfolio(SEED_REPORT)

  it("rapproche chaque agent de sa fiche, du plus utilisé au moins utilisé", () => {
    expect(agents).toHaveLength(SEED_REPORT.rows.length)
    expect(agents.every((a) => a.profile)).toBe(true)
    expect(agents.slice(0, 3).map((a) => [a.name, a.missions])).toEqual([["Crosswinds", 20], ["CrisisMaker", 17], ["Security Design Reviewer", 6]])
    expect(agents.filter((a) => a.industrialised)).toHaveLength(10)
  })

  it("compte chaque personne une seule fois, quels que soient son rôle et ses accents", () => {
    const profile = { ...AGENT_PROFILES[0], owner: "Zoé TEST", team: ["zoe test (PMO)", "Autre TEST (IA)", ""] }
    expect(makerKeys(profile)).toEqual(["zoe test", "autre test"])
    expect(countMakers([profile, profile])).toBe(2)
  })
})

describe("constellation", () => {
  const agents = agentPortfolio(SEED_REPORT)

  it.each([
    [560, 460],
    [900, 420],
    [360, 360],
  ])("place tous les agents dans un cadre %i × %i, sans superposition ni hasard", (width, height) => {
    const { stars, links } = layoutConstellation(agents, width, height, 5)
    for (const s of stars) {
      expect(s.x - s.reach).toBeGreaterThanOrEqual(0)
      expect(s.x + s.reach).toBeLessThanOrEqual(width)
      expect(s.y - s.reach).toBeGreaterThanOrEqual(0)
      expect(s.y + s.reach).toBeLessThanOrEqual(height)
    }
    stars.forEach((a, i) => stars.slice(i + 1).forEach((b) => expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(a.r + b.r)))
    expect(links.some((l) => l.kind === "makers")).toBe(true)
    expect(layoutConstellation(agents, width, height, 5).stars.map((s) => [s.x, s.y])).toEqual(stars.map((s) => [s.x, s.y]))
  })

  it("accepte un portefeuille vide ou d'un seul agent", () => {
    expect(layoutConstellation([], 500, 400).stars).toEqual([])
    expect(layoutConstellation(agents.slice(0, 1), 500, 400, 1).stars).toHaveLength(1)
  })
})
