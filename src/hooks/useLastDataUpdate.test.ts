import { describe, expect, it } from "vitest"
import { dataDate } from "./useLastDataUpdate"
import { SEED_REFERENCE_AT } from "../lib/seedData"

describe("date des données affichées", () => {
  const reference = new Date(SEED_REFERENCE_AT)

  it("date les données du dernier fichier de suivi, même après un import plus ancien dans ce navigateur", () => {
    // Import du 19/11 remplacé par les données de référence : l'affichage ne doit plus dire « 19/11 ».
    expect(dataDate({ lastImportAt: "2026-11-19T09:00:00.000Z", editedAt: null, reportUpdatedAt: null })).toEqual(reference)
    expect(dataDate({ lastImportAt: null, editedAt: null, reportUpdatedAt: undefined })).toEqual(reference)
  })

  it("date les données d'un import plus récent que le fichier de suivi", () => {
    const recent = "2027-01-05T09:00:00.000Z"
    expect(dataDate({ lastImportAt: recent, editedAt: null, reportUpdatedAt: null })).toEqual(new Date(recent))
  })

  it("garde la date d'un pilotage modifié à la main et conservé", () => {
    const edited = "2026-11-20T09:00:00.000Z"
    expect(dataDate({ lastImportAt: "2026-11-19T09:00:00.000Z", editedAt: edited, reportUpdatedAt: null })).toEqual(new Date(edited))
  })
})
