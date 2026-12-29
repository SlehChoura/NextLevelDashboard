import { useCallback, useEffect, useRef, useState, type ReactNode } from "react"
import { createPortal } from "react-dom"
import { ChevronLeft, ChevronRight, X } from "lucide-react"
import { LineConcept } from "../ui/LineConcept"
import { useI18n } from "../../i18n"

export interface StorySlide {
  id: string
  /** Nom de la diapositive, lu par les lecteurs d'écran et affiché en bas. */
  title: string
  content: ReactNode
}

/**
 * Présentation en plein écran, une idée par écran : flèches du clavier, clavier de télécommande (Page
 * suivante / précédente), boutons, ou balayage sur mobile. Échap ou la croix la referme et rend le focus
 * au bouton d'origine. Si le navigateur refuse le plein écran, elle occupe toute la fenêtre.
 */
export function StoryDeck({ slides, label, onClose }: { slides: StorySlide[]; label: string; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)
  const touchX = useRef<number | null>(null)
  const close = useRef(onClose)
  const { t } = useI18n()
  const last = slides.length - 1
  const go = useCallback((delta: number) => setIndex((i) => Math.min(last, Math.max(0, i + delta))), [last])

  useEffect(() => {
    close.current = onClose
  }, [onClose])

  useEffect(() => {
    const el = ref.current
    const root = document.getElementById("root")
    const previous = document.activeElement as HTMLElement | null
    const overflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    root?.setAttribute("inert", "")
    el?.focus()
    let wasFullscreen = false
    void el?.requestFullscreen?.().catch(() => undefined)
    const onFullscreen = () => {
      if (document.fullscreenElement === el) wasFullscreen = true
      else if (wasFullscreen) close.current()
    }
    document.addEventListener("fullscreenchange", onFullscreen)
    return () => {
      document.removeEventListener("fullscreenchange", onFullscreen)
      if (document.fullscreenElement === el) void document.exitFullscreen().catch(() => undefined)
      document.body.style.overflow = overflow
      root?.removeAttribute("inert")
      previous?.focus?.()
    }
  }, [])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const onControl = (e.target as HTMLElement | null)?.closest?.("button, a") !== null
      if (e.key === "Escape") close.current()
      else if (["ArrowRight", "ArrowDown", "PageDown"].includes(e.key) || (e.key === " " && !onControl)) go(1)
      else if (["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key)) go(-1)
      else if (e.key === "Home") setIndex(0)
      else if (e.key === "End") setIndex(last)
      else return
      e.preventDefault()
      e.stopPropagation()
    }
    // En phase de capture : la page en dessous a ses propres raccourcis.
    window.addEventListener("keydown", onKey, true)
    return () => window.removeEventListener("keydown", onKey, true)
  }, [go, last])

  const slide = slides[index]
  const control = "flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition hover:bg-white/20 disabled:opacity-30"

  return createPortal(
    <div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label={label}
      tabIndex={-1}
      className="no-print story-deck fixed inset-0 z-50 flex flex-col overflow-hidden text-white outline-none"
      style={{ background: "radial-gradient(120% 90% at 85% 0%, #4a21d0 0%, #2c1680 42%, #130835 100%)" }}
      onTouchStart={(e) => {
        touchX.current = e.touches[0].clientX
      }}
      onTouchEnd={(e) => {
        const from = touchX.current
        touchX.current = null
        const delta = from === null ? 0 : e.changedTouches[0].clientX - from
        if (Math.abs(delta) > 60) go(delta < 0 ? 1 : -1)
      }}
    >
      <LineConcept className="absolute inset-x-0 bottom-0 h-1/2 w-full opacity-15" />

      <div className="relative flex items-center gap-4 px-5 pt-5 sm:px-10">
        <div className="flex flex-1 gap-1.5">
          {slides.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`${i + 1}. ${s.title}`}
              aria-current={i === index ? "step" : undefined}
              className="group flex-1 py-3"
            >
              <span className={`block h-1 rounded-full transition-colors duration-300 ${i <= index ? "bg-[var(--color-energy)]" : "bg-white/25 group-hover:bg-white/50"}`} />
            </button>
          ))}
        </div>
        <button type="button" onClick={onClose} className={control} aria-label={t("Quitter la présentation", "Leave the presentation")}>
          <X className="h-5 w-5" aria-hidden />
        </button>
      </div>

      <div className="relative min-h-0 flex-1 overflow-y-auto">
        <section key={slide.id} className="story-slide mx-auto flex min-h-full w-full max-w-[1320px] flex-col justify-center px-6 py-6 sm:px-12" aria-live="polite" aria-label={slide.title}>
          {slide.content}
        </section>
      </div>

      <div className="relative flex items-center justify-between gap-4 px-5 pb-5 sm:px-10">
        <p className="min-w-0 truncate text-sm text-white/65">
          <span className="font-semibold text-white tabular-nums">{index + 1}</span> / {slides.length} · {slide.title}
        </p>
        <div className="flex gap-2">
          <button type="button" onClick={() => go(-1)} disabled={index === 0} className={control} aria-label={t("Diapositive précédente", "Previous slide")}>
            <ChevronLeft className="h-5 w-5" aria-hidden />
          </button>
          <button type="button" onClick={() => go(1)} disabled={index === last} className={control} aria-label={t("Diapositive suivante", "Next slide")}>
            <ChevronRight className="h-5 w-5" aria-hidden />
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}

/** Titre d'une diapositive : grande phrase, mise en valeur éventuelle en vert, précision en dessous. */
export function StoryTitle({ children, sub }: { children: ReactNode; sub?: ReactNode }) {
  return (
    <header>
      <h2 className="max-w-4xl text-3xl leading-[1.12] font-semibold tracking-tight text-balance sm:text-5xl">{children}</h2>
      {sub && <p className="mt-4 max-w-2xl text-base text-white/75 sm:text-lg">{sub}</p>}
    </header>
  )
}
