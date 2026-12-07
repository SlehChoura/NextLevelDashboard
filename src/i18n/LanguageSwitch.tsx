import { useLangStore, type Lang } from "./index"

function FlagFr() {
  return (
    <svg viewBox="0 0 30 20" className="h-3.5 w-5 rounded-[2px]" aria-hidden>
      <rect width="10" height="20" x="0" fill="#0055A4" />
      <rect width="10" height="20" x="10" fill="#FFFFFF" />
      <rect width="10" height="20" x="20" fill="#EF4135" />
    </svg>
  )
}

function FlagUk() {
  return (
    <svg viewBox="0 0 60 30" className="h-3.5 w-5 rounded-[2px]" preserveAspectRatio="none" aria-hidden>
      <rect width="60" height="30" fill="#012169" />
      <path d="M0,0 L60,30 M60,0 L0,30" stroke="#FFFFFF" strokeWidth="6" />
      <path d="M0,0 L60,30 M60,0 L0,30" stroke="#C8102E" strokeWidth="3" />
      <path d="M30,0 V30 M0,15 H60" stroke="#FFFFFF" strokeWidth="10" />
      <path d="M30,0 V30 M0,15 H60" stroke="#C8102E" strokeWidth="6" />
    </svg>
  )
}

const OPTIONS: { lang: Lang; code: string; label: string; Flag: () => React.JSX.Element }[] = [
  { lang: "fr", code: "FR", label: "Français", Flag: FlagFr },
  { lang: "en", code: "EN", label: "English", Flag: FlagUk },
]

/**
 * Choix de la langue de l'interface, par drapeau. Sur fond sombre (menu sur le dégradé Wavestone).
 */
export function LanguageSwitch({ className = "" }: { className?: string }) {
  const lang = useLangStore((s) => s.lang)
  const setLang = useLangStore((s) => s.setLang)
  return (
    <div role="group" aria-label="Langue / Language" className={`inline-flex rounded-full border border-white/20 bg-white/[0.06] p-0.5 ${className}`}>
      {OPTIONS.map(({ lang: value, code, label, Flag }) => {
        const active = value === lang
        return (
          <button
            key={value}
            type="button"
            lang={value}
            onClick={() => setLang(value)}
            aria-pressed={active}
            title={label}
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors duration-200 ${
              active ? "bg-white text-[var(--color-primary)] shadow-sm" : "text-white/75 hover:text-white"
            }`}
          >
            <Flag />
            {code}
          </button>
        )
      })}
    </div>
  )
}
