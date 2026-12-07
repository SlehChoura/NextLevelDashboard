import { Component, type ReactNode } from "react"
import { isChunkLoadError, reloadLatestVersion } from "../../lib/staleVersion"
import { ClearBrowserDataButton } from "../common/ClearBrowserDataButton"
import { currentLang, makeI18n } from "../../i18n"

interface State {
  error: Error | null
  reloading: boolean
}

/**
 * Empêche une page en erreur de faire disparaître toute l'application (page blanche, menu compris).
 * Fichier de page introuvable après une mise en ligne : rechargement de la dernière version. Autre
 * erreur (ex: données enregistrées illisibles) : message avec les moyens d'en sortir.
 */
export class PageErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null, reloading: false }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { error }
  }

  componentDidCatch(error: Error) {
    if (isChunkLoadError(error) && reloadLatestVersion()) this.setState({ reloading: true })
    console.error("Page en erreur :", error)
  }

  render() {
    const { error, reloading } = this.state
    if (!error) return this.props.children

    const stale = isChunkLoadError(error)
    // Composant de classe : la langue est lue au moment de l'affichage de l'erreur.
    const { t } = makeI18n(currentLang())
    return (
      <div className="mx-auto max-w-2xl px-6 py-16">
        <div className="rounded-xl border border-[var(--color-warning)]/40 bg-[var(--color-surface)] p-6">
          <h1 className="text-lg font-semibold text-[var(--color-text)]">
            {stale
              ? t("Une nouvelle version du site est en ligne", "A new version of the site is live")
              : t("Cette page n'a pas pu s'afficher", "This page could not be displayed")}
          </h1>
          <p className="mt-2 text-sm text-[var(--color-text-muted)]">
            {reloading
              ? t("Chargement de la dernière version…", "Loading the latest version…")
              : stale
                ? t(
                    "Rechargez la page pour l'utiliser. Si le problème persiste, attendez quelques minutes : la mise en ligne n'est pas encore terminée partout.",
                    "Reload the page to use it. If the problem persists, wait a few minutes: the release has not yet reached every server.",
                  )
                : t(
                    "Rechargez la page. Si l'erreur revient, les données enregistrées dans ce navigateur sont peut-être en cause : effacez-les puis réimportez le fichier de suivi.",
                    "Reload the page. If the error comes back, the data stored in this browser may be the cause: clear it, then re-import the tracking file.",
                  )}
          </p>
          {!reloading && (
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                onClick={() => window.location.reload()}
                className="rounded-full px-4 py-2 text-xs font-semibold text-white"
                style={{ backgroundColor: "var(--color-accent)" }}
              >
                {t("Recharger la page", "Reload the page")}
              </button>
              {!stale && <ClearBrowserDataButton />}
            </div>
          )}
          {!stale && (
            <p className="mt-4 break-words text-xs text-[var(--color-text-muted)]">
              {t("Détail technique :", "Technical details:")} {error.message}
            </p>
          )}
        </div>
      </div>
    )
  }
}
