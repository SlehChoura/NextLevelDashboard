import { describe, expect, it } from "vitest"
import { buildCombinedWorkbook, parseCombinedWorkbook } from "./combinedImport"
import { PILOTAGE_OBJECTIVES } from "./pilotage"
import type { ActionItem } from "./actions"
import { SEED_ACTIONS, SEED_REPORT } from "./seedData"
import {
  ACTIONS_SHEET_NAME,
  DASHBOARD_SHEET_NAME,
  PILOTAGE_SHEET_NAME,
  KNOWN_REFERENCE_WARNINGS,
  referenceWorkbook,
  roundTrip,
  workbookFrom,
} from "../test/referenceWorkbook"

const PIL_HEADERS = ["Clé", "Catégorie", "Indicateur", "Valeur actuelle", "Cible", "Unité"]
const ACT_HEADERS = ["Clé", "Titre", "Porteur", "Clé objectif", "Objectif lié", "Statut", "Échéance"]

describe("import du fichier de référence", () => {
  const result = parseCombinedWorkbook(referenceWorkbook(), [])

  it("ne signale que l'écart connu entre onglets du fichier de suivi", () => {
    expect(result.warnings).toEqual(KNOWN_REFERENCE_WARNINGS)
  })

  it("restitue les valeurs et cibles de tous les objectifs", () => {
    expect(result.pilotage?.unmatched).toEqual([])
    expect(result.pilotage?.valueUpdates).toEqual(
      Object.fromEntries(PILOTAGE_OBJECTIVES.map((o) => [o.id, o.defaultCurrent])),
    )
    expect(result.pilotage?.targetUpdates).toEqual(Object.fromEntries(PILOTAGE_OBJECTIVES.map((o) => [o.id, o.target])))
  })

  it("restitue les actions à l'identique (hors identifiant)", () => {
    const strip = ({ id: _id, ...rest }: { id: string }) => rest
    expect(result.actions?.unmatchedObjectives).toEqual([])
    expect(result.actions?.actions.map(strip)).toEqual(SEED_ACTIONS.map(strip))
  })

  it("reconnaît les actions existantes par leur clé", () => {
    const again = parseCombinedWorkbook(referenceWorkbook(), SEED_ACTIONS)
    expect(again.actions?.updated).toBe(SEED_ACTIONS.length)
    expect(again.actions?.created).toBe(0)
    expect(again.actions?.actions.map((a) => a.id)).toEqual(SEED_ACTIONS.map((a) => a.id))
  })

  it("ne duplique pas les actions quand le fichier n'a pas de clé (cas réel)", () => {
    // Le fichier de suivi fourni laisse la colonne « Clé » vide : les lignes doivent être
    // rattachées aux actions existantes par leur titre, pas ajoutées à côté.
    const rows = SEED_ACTIONS.map((a) => ["", a.title, a.owner, a.objectiveId, "", "En cours", a.dueDate])
    const workbook = workbookFrom({ [ACTIONS_SHEET_NAME]: [ACT_HEADERS, ...rows] })
    const first = parseCombinedWorkbook(workbook, SEED_ACTIONS).actions!
    expect(first.actions).toHaveLength(SEED_ACTIONS.length)
    expect(first.actions.map((a) => a.id)).toEqual(SEED_ACTIONS.map((a) => a.id))
    expect([first.created, first.updated, first.removed]).toEqual([0, SEED_ACTIONS.length, 0])

    // Réimporter le même fichier une seconde fois ne change rien au nombre d'actions.
    const second = parseCombinedWorkbook(workbook, first.actions).actions!
    expect(second.actions.map((a) => a.id)).toEqual(first.actions.map((a) => a.id))
  })

  it("retire les actions absentes du fichier, qui fait foi", () => {
    const workbook = workbookFrom({
      [ACTIONS_SHEET_NAME]: [ACT_HEADERS, ["", SEED_ACTIONS[0].title, "Moi", "", "", "Fait", ""], ["", "Nouvelle", "Moi", "", "", "", ""]],
    })
    const result = parseCombinedWorkbook(workbook, SEED_ACTIONS).actions!
    expect(result.actions.map((a) => a.title)).toEqual([SEED_ACTIONS[0].title, "Nouvelle"])
    expect(result.actions[0].id).toBe(SEED_ACTIONS[0].id)
    expect([result.created, result.updated, result.removed]).toEqual([1, 1, SEED_ACTIONS.length - 1])
  })

  it("rattache deux lignes de même titre à deux actions distinctes", () => {
    const workbook = workbookFrom({ [ACTIONS_SHEET_NAME]: [ACT_HEADERS, ["", "Même", "", "", "", "", ""], ["", "Même", "", "", "", "", ""]] })
    const existing = [{ ...SEED_ACTIONS[0], id: "x1", title: "Même" }]
    const ids = parseCombinedWorkbook(workbook, existing).actions!.actions.map((a) => a.id)
    expect(ids[0]).toBe("x1")
    expect(new Set(ids).size).toBe(2)
  })

  it("n'efface pas les actions quand l'onglet Actions est vide", () => {
    expect(parseCombinedWorkbook(workbookFrom({ [ACTIONS_SHEET_NAME]: [ACT_HEADERS] }), SEED_ACTIONS).actions).toBeNull()
  })

  it("restitue le dashboard des agents à l'identique", () => {
    const strip = ({ __id: _id, ...rest }: { __id: string }) => rest
    expect(result.dashboard?.template.criteria).toEqual(SEED_REPORT.template.criteria)
    expect(result.dashboard?.rows.map(strip)).toEqual(SEED_REPORT.rows.map(strip))
  })
})

describe("onglet Suivi pilotage", () => {
  it("reconnaît un objectif par sa clé quelle que soit son écriture, ou par son libellé", () => {
    const result = parseCombinedWorkbook(
      workbookFrom({
        [PILOTAGE_SHEET_NAME]: [
          PIL_HEADERS,
          ["Publication_AIShowcase", "", "", 7, 12, ""],
          ["", "", "Agents disponibles", "11,5", "", ""],
          ["cle_inconnue", "", "Objectif inconnu", 1, 2, ""],
        ],
      }),
      [],
    )
    expect(result.pilotage?.valueUpdates).toEqual({ publication_ai_showcase: 7, agents_disponibles: 11.5 })
    expect(result.pilotage?.targetUpdates).toEqual({ publication_ai_showcase: 12 })
    expect(result.pilotage?.unmatched).toEqual(["Objectif inconnu"])
  })
})

describe("onglet Actions", () => {
  const result = parseCombinedWorkbook(
    workbookFrom({
      [ACTIONS_SHEET_NAME]: [
        ACT_HEADERS,
        ["", "Action A", "Moi", "DESCRIPTION_CICD", "", "Terminé", new Date(Date.UTC(2026, 9, 6))],
        ["", "Action B", "Moi", "", "Agents disponibles", "EN COURS", "2026-10-15"],
        ["", "Action C", "Moi", "x", "y", "statut bizarre", "demain"],
        ["", "", "Moi", "", "", "Fait", ""],
      ],
    }),
    [],
  )
  const actions = result.actions!

  it("interprète statuts, dates et objectifs liés", () => {
    expect(actions.actions.map((a) => [a.title, a.objectiveId, a.status, a.dueDate])).toEqual([
      ["Action A", "description_cicd", "done", "2026-10-06"],
      ["Action B", "agents_disponibles", "in_progress", "2026-10-15"],
      ["Action C", "", "todo", ""],
    ])
  })

  it("compte les lignes ignorées ou non rattachées", () => {
    expect(actions.created).toBe(3)
    expect(actions.skippedNoTitle).toBe(1)
    expect(actions.unmatchedObjectives).toEqual(["Action C"])
  })
})

describe("onglets absents", () => {
  it("ignore simplement les onglets manquants", () => {
    const result = parseCombinedWorkbook(workbookFrom({ Autre: [["a"], [1]] }), [])
    expect(result.pilotage).toBeNull()
    expect(result.actions).toBeNull()
    expect(result.dashboard).toBeNull()
    expect(result.warnings).toEqual([])
  })

  it("ignore un onglet agents sans aucune ligne", () => {
    const result = parseCombinedWorkbook(workbookFrom({ [DASHBOARD_SHEET_NAME]: [["Nos agents IA4CYB", "Status"]] }), [])
    expect(result.dashboard).toBeNull()
  })
})

describe("cellules vides", () => {
  it("ne remettent pas une valeur ou une cible à 0", () => {
    const result = parseCombinedWorkbook(
      workbookFrom({ [PILOTAGE_SHEET_NAME]: [PIL_HEADERS, ["agents_disponibles", "", "", "", " ", ""]] }),
      [],
    )
    expect(result.pilotage?.valueUpdates).toEqual({})
    expect(result.pilotage?.targetUpdates).toEqual({})
  })
})

describe("fichier téléchargé (modèle pré-rempli)", () => {
  it("contient le dashboard actuel et se réimporte à l'identique", () => {
    const values = Object.fromEntries(PILOTAGE_OBJECTIVES.map((o) => [o.id, o.defaultCurrent]))
    const targets = Object.fromEntries(PILOTAGE_OBJECTIVES.map((o) => [o.id, o.target]))
    const workbook = roundTrip(buildCombinedWorkbook(values, targets, SEED_ACTIONS, SEED_REPORT))
    const result = parseCombinedWorkbook(workbook, SEED_ACTIONS)
    const strip = ({ __id: _id, ...rest }: { __id: string }) => rest
    expect(result.warnings).toEqual(KNOWN_REFERENCE_WARNINGS)
    expect(result.dashboard?.rows.map(strip)).toEqual(SEED_REPORT.rows.map(strip))
    expect(result.dashboard?.template.criteria).toEqual(SEED_REPORT.template.criteria)
  })
})

describe("onglet pilotage : pourcentages et nombres saisis dans Excel", () => {
  it("lit « 100 % » (cellule au format pourcentage) comme 100, et « 75 % » écrit en texte comme 75", () => {
    const workbook = workbookFrom({
      [PILOTAGE_SHEET_NAME]: [
        PIL_HEADERS,
        ["disponibilite_cicd", "", "", 1, 1, "%"],
        ["guidelines_cicd", "", "", "75 %", "100%", "%"],
        ["consultants_vibe_coding", "", "", "1 234", 250, "consultants"],
      ],
    })
    // Format pourcentage appliqué dans Excel aux deux cellules de « Disponibilité de la chaîne CI/CD ».
    const sheet = workbook.Sheets[PILOTAGE_SHEET_NAME]
    for (const ref of ["D2", "E2"]) {
      sheet[ref].z = "0%"
      delete sheet[ref].w
    }
    const result = parseCombinedWorkbook(workbook, [])
    expect(result.pilotage?.valueUpdates).toEqual({ disponibilite_cicd: 100, guidelines_cicd: 75, consultants_vibe_coding: 1234 })
    expect(result.pilotage?.targetUpdates).toMatchObject({ disponibilite_cicd: 100, guidelines_cicd: 100 })
  })
})

describe("onglet Actions : échéances", () => {
  const existing = [
    { id: "a1", title: "Action A", owner: "Moi", objectiveId: "", status: "todo" as const, dueDate: "2026-12-01" },
    { id: "a2", title: "Action B", owner: "Moi", objectiveId: "", status: "todo" as const, dueDate: "2026-12-02" },
  ]

  it("lit JJ/MM/AAAA, garde l'échéance connue si la nouvelle est illisible, et vide si la cellule l'est", () => {
    const result = parseCombinedWorkbook(
      workbookFrom({
        [ACTIONS_SHEET_NAME]: [
          ACT_HEADERS,
          ["a1", "Action A", "Moi", "", "", "À faire", "bientôt"],
          ["a2", "Action B", "Moi", "", "", "À faire", ""],
          ["", "Action C", "Moi", "", "", "À faire", "15/12/2026"],
        ],
      }),
      existing,
    )
    expect(result.actions?.actions.map((a) => [a.title, a.dueDate])).toEqual([
      ["Action A", "2026-12-01"],
      ["Action B", ""],
      ["Action C", "2026-12-15"],
    ])
    expect(result.actions?.unreadableDueDates).toEqual(["Action A"])
  })

  it("lit « Suivi régulier sans date de fin » comme une action récurrente, et le réécrit tel quel", () => {
    const rows = [
      ACT_HEADERS,
      ["a1", "Action A", "Moi", "", "", "En cours", "Suivi régulier sans date de fin"],
      ["a2", "Action B", "Moi", "", "", "En cours", "Récurrent"],
    ]
    const result = parseCombinedWorkbook(workbookFrom({ [ACTIONS_SHEET_NAME]: rows }), existing)
    expect(result.actions?.actions.map((a) => [a.dueDate, a.recurring])).toEqual([["", true], ["", true]])
    expect(result.actions?.unreadableDueDates).toEqual([])
    expect(result.warnings.filter((w) => w.includes("échéance"))).toEqual([])
    const again = parseCombinedWorkbook(roundTrip(buildCombinedWorkbook({}, {}, result.actions!.actions)), [])
    expect(again.actions?.actions.map((a) => a.recurring)).toEqual([true, true])
  })

  it("ne décale pas une échéance au fil des téléchargements et réimports", () => {
    let current: ActionItem[] = [{ ...existing[0], dueDate: "2026-11-15" }]
    for (let i = 0; i < 3; i += 1) {
      current = parseCombinedWorkbook(roundTrip(buildCombinedWorkbook({}, {}, current)), current).actions!.actions
    }
    expect(current[0].dueDate).toBe("2026-11-15")
  })

  it("lit une vraie date Excel au bon jour", () => {
    // aoa_to_sheet enregistre la date telle qu'affichée dans le fuseau du poste (minuit local).
    const result = parseCombinedWorkbook(
      workbookFrom({ [ACTIONS_SHEET_NAME]: [ACT_HEADERS, ["", "Action D", "Moi", "", "", "À faire", new Date(2026, 10, 15)]] }),
      [],
    )
    expect(result.actions?.actions[0].dueDate).toBe("2026-11-15")
  })
})
