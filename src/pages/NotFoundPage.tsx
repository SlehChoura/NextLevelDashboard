import { Link } from "react-router-dom"
import { useI18n } from "../i18n"

export function NotFoundPage() {
  const { t } = useI18n()
  return (
    <div className="mx-auto max-w-2xl px-6 py-16 text-center">
      <h1 className="text-xl font-semibold text-[var(--color-text)]">{t("Page introuvable", "Page not found")}</h1>
      <Link to="/" className="mt-3 inline-block text-sm text-[var(--color-accent)] underline">
        {t("Retour à l'accueil", "Back to home")}
      </Link>
    </div>
  )
}
