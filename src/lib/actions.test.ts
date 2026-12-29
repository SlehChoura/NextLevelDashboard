import { describe, expect, it } from "vitest"
import { isLate, openActionsByDueDate, type ActionItem } from "./actions"

const action = (id: string, patch: Partial<ActionItem> = {}): ActionItem => ({
  id, title: id, owner: "", objectiveId: "", status: "in_progress", dueDate: "", ...patch,
})

describe("échéances des actions", () => {
  it("ne met jamais en retard une action sans date ou suivie en continu", () => {
    expect(isLate(action("a", { dueDate: "2026-12-31" }), "2027-01-02")).toBe(true)
    expect(isLate(action("a", { dueDate: "2026-12-31", status: "done" }), "2027-01-02")).toBe(false)
    expect(isLate(action("a"), "2027-01-02")).toBe(false)
    expect(isLate(action("a", { recurring: true }), "2027-01-02")).toBe(false)
  })

  it("trie les actions ouvertes : dates, puis sans date, puis suivis réguliers", () => {
    const list = [action("suivi", { recurring: true }), action("sans"), action("tard", { dueDate: "2027-02-01" }), action("tot", { dueDate: "2027-01-01" }), action("fini", { status: "done", dueDate: "2026-01-01" })]
    expect(openActionsByDueDate(list).map((a) => a.id)).toEqual(["tot", "tard", "sans", "suivi"])
  })
})
