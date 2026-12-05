import { ExternalLink } from "lucide-react";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { PHOTOS, photoSrc } from "@/features/landing/photos";

/** The credits of the photographs (author, licence, source), as CC BY and CC BY-SA ask. */
export default function Credits() {
  const { t } = useTranslation();
  useEffect(() => {
    document.title = `${t("credits.title")} · ${t("app.name")}`;
  }, [t]);
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold leading-tight sm:text-3xl">{t("credits.title")}</h1>
      <p className="text-muted">{t("credits.lead")}</p>
      <ul className="space-y-4">
        {Object.values(PHOTOS).map((p) => (
          <li key={p.id} className="flex gap-4 rounded-card border border-border bg-surface p-4">
            <img
              src={photoSrc(p, p.widths[0])}
              alt=""
              aria-hidden="true"
              loading="lazy"
              className="size-20 shrink-0 rounded-xl object-cover"
            />
            <div className="min-w-0 space-y-1 text-sm">
              <p className="font-semibold" lang="en" dir="auto">
                {p.credit.title}
              </p>
              <p>
                {t("credits.author")} <span dir="auto">{p.credit.author}</span>
              </p>
              <p>
                {t("credits.licence")}{" "}
                <a href={p.credit.licenceUrl} target="_blank" rel="noopener noreferrer" className="underline">
                  {p.credit.licence}
                </a>
              </p>
              <a
                href={p.credit.page}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-touch items-center gap-1 font-semibold underline"
              >
                {t("credits.source")}
                <ExternalLink className="size-4" aria-hidden="true" />
              </a>
            </div>
          </li>
        ))}
      </ul>
      <p className="text-sm text-muted">{t("credits.note")}</p>
      <Link to="/" className="inline-flex min-h-touch items-center font-semibold underline">
        {t("credits.back")}
      </Link>
    </div>
  );
}
