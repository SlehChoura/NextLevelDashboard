import { clearBrowserData } from "../../lib/browserData"
import { useI18n } from "../../i18n"

export function ClearBrowserDataButton() {
  const { t } = useI18n()
  function onClick() {
    const ok = window.confirm(
      t(
        "Effacer toutes les données IA4CYB enregistrées dans ce navigateur (imports, actions, historique, corrections) ?\n\n" +
          "Le site affichera de nouveau les données de référence. Cette action est irréversible.",
        "Clear all AI4CYB data stored in this browser (imports, actions, history, corrections)?\n\n" +
          "The site will show the reference data again. This cannot be undone.",
      ),
    )
    if (!ok) return
    try {
      clearBrowserData()
    } finally {
      window.location.reload()
    }
  }

  return (
    <button
      onClick={onClick}
      className="no-print rounded-lg border border-[var(--color-border)] px-3 py-1.5 text-xs font-medium text-[var(--color-text)] hover:border-[var(--color-danger)] hover:text-[var(--color-danger)]"
    >
      {t("Effacer les données de ce navigateur", "Clear this browser's data")}
    </button>
  )
}
