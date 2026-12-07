import type { ReportMeta } from "../../types"
import { useI18n } from "../../i18n"

export function ReportMetaForm({
  meta,
  onChange,
}: {
  meta: ReportMeta
  onChange: (patch: Partial<ReportMeta>) => void
}) {
  const { t } = useI18n()
  const fields: { key: keyof ReportMeta; label: string; placeholder: string }[] = [
    {
      key: "title",
      label: t("Titre du rapport", "Report title"),
      placeholder: t("Ex. Reporting sécurité — Septembre 2026", "E.g. Security reporting — September 2026"),
    },
    { key: "client", label: t("Client / entité", "Client / entity"), placeholder: t("Ex. Acme Corp", "E.g. Acme Corp") },
    { key: "author", label: t("Auteur", "Author"), placeholder: t("Ex. Votre nom", "E.g. Your name") },
    { key: "period", label: t("Période", "Period"), placeholder: t("Ex. Septembre 2026", "E.g. September 2026") },
  ]

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {fields.map((f) => (
        <label key={f.key} className="text-sm text-[var(--color-text)]">
          {f.label}
          <input
            type="text"
            value={meta[f.key] ?? ""}
            placeholder={f.placeholder}
            onChange={(e) => onChange({ [f.key]: e.target.value })}
            className="mt-1 w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm text-[var(--color-text)]"
          />
        </label>
      ))}
    </div>
  )
}
