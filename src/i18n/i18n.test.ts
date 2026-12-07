import { describe, expect, it } from "vitest"
import { makeI18n } from "./index"
import { translateTerm } from "./terms"
import { actionStatusLabel, categoryLabel, objectiveText, ownerLabel, visibleStatusLabel } from "./shared"
import { PILOTAGE_OBJECTIVES, CATEGORY_LABELS, OWNER_LABELS, VISIBLE_STATUS_LABELS } from "../lib/pilotage"
import { ACTION_STATUS_LABELS } from "../lib/actions"
import { DASHBOARD_HEADERS } from "../lib/seedData"

describe("traductions de l'interface", () => {
  const fr = makeI18n("fr")
  const en = makeI18n("en")

  it("renvoie le texte de la langue choisie", () => {
    expect(fr.t("Accueil", "Home")).toBe("Accueil")
    expect(en.t("Accueil", "Home")).toBe("Home")
    expect(fr.locale).toBe("fr-FR")
    expect(en.locale).toBe("en-GB")
  })

  it("accorde les nombres selon la règle de chaque langue", () => {
    expect(fr.n(0, ["action", "actions"], ["action", "actions"])).toBe("0 action")
    expect(en.n(0, ["action", "actions"], ["action", "actions"])).toBe("0 actions")
    expect(en.n(1, ["action", "actions"], ["action", "actions"])).toBe("1 action")
    expect(fr.n(2, ["action", "actions"], ["action", "actions"])).toBe("2 actions")
  })

  it("formate les dates au format du pays", () => {
    expect(fr.date("2026-12-07")).toBe("07/12/2026")
    expect(en.date("2026-12-07")).toBe("07/12/2026")
    expect(en.date("2026-12-07", { day: "numeric", month: "long" })).toBe("7 December")
  })

  it("traduit tous les objectifs, catégories, responsables et statuts", () => {
    for (const o of PILOTAGE_OBJECTIVES) {
      const text = objectiveText(o, "en")
      expect(text.label, o.id).not.toBe(o.label)
      expect(text.description).not.toBe(o.description)
      expect(objectiveText(o, "fr").label).toBe(o.label)
    }
    for (const c of Object.keys(CATEGORY_LABELS) as (keyof typeof CATEGORY_LABELS)[]) expect(categoryLabel(c, "en")).toBeTruthy()
    for (const o of Object.keys(OWNER_LABELS) as (keyof typeof OWNER_LABELS)[]) expect(ownerLabel(o, "en")).toBeTruthy()
    for (const s of Object.keys(VISIBLE_STATUS_LABELS) as (keyof typeof VISIBLE_STATUS_LABELS)[]) expect(visibleStatusLabel(s, "en")).not.toBe(VISIBLE_STATUS_LABELS[s])
    for (const s of Object.keys(ACTION_STATUS_LABELS) as (keyof typeof ACTION_STATUS_LABELS)[]) expect(actionStatusLabel(s, "en")).not.toBe(ACTION_STATUS_LABELS[s])
  })

  it("traduit les colonnes et statuts connus du fichier de suivi, et laisse le reste tel quel", () => {
    for (const h of DASHBOARD_HEADERS) expect(translateTerm(h, "en"), h).toBeTruthy()
    expect(translateTerm("Propale type", "en")).toBe("Standard proposal")
    expect(translateTerm("Utilisable en mission opérationnelle", "en")).toBe("Usable in live engagements")
    expect(translateTerm("Oui", "en")).toBe("Yes")
    expect(translateTerm("Crisis Maker", "en")).toBe("Crisis Maker")
    expect(translateTerm("Propale type", "fr")).toBe("Propale type")
  })
})
