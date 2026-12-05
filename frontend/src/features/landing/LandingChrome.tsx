import { History, Leaf, Menu, ScanLine, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { LanguageSwitch, ThemeSwitch } from "@/components/ui";
import { cn } from "@/lib/cn";

export const SECTIONS = [
  { id: "fonctionnement", key: "how" },
  { id: "securite", key: "safety" },
  { id: "cultures", key: "crops" },
  { id: "offres", key: "offers" },
] as const;

/** The mark: a leaf in a rounded tile, then the name. */
export function Mark({ className }: { className?: string }) {
  const { t } = useTranslation();
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span className="grid size-9 place-items-center rounded-xl bg-brand-leaf text-brand-green">
        <Leaf className="size-5" aria-hidden="true" />
      </span>
      <span className="font-display text-2xl tracking-tight">{t("app.name")}</span>
    </span>
  );
}

/** The main action of the page: the same words in the header, the hero and the close. A link to the scanner of the
 * home page, from every page. */
export function ScanLink({ className, onClick }: { className?: string; onClick?: () => void }) {
  const { t } = useTranslation();
  return (
    <Link to="/#scan" onClick={onClick} className={cn("lp-btn lp-btn--primary", className)}>
      <ScanLine className="size-5" aria-hidden="true" />
      {t("landing.nav.scan")}
    </Link>
  );
}

/** Fixed header: over the hero's photograph it is clear, past it it takes the page's ground. On a phone the
 * section links open in a full-screen menu. */
export function LandingNav() {
  const { t } = useTranslation();
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const on = () => setSolid(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 h-[var(--nav)] transition-colors duration-300 print:hidden",
        solid || open ? "border-b border-border/60 bg-bg/85 text-text backdrop-blur-lg" : "text-brand-green",
      )}
    >
      <div className="lp-wrap flex h-full items-center gap-4">
        <Link to="/" aria-label={t("landing.nav.home")} className="lp-link-plain me-auto min-h-touch">
          <Mark className="h-full" />
        </Link>
        <nav aria-label={t("landing.nav.label")} className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <Link to={`/#${s.id}`} className="lp-navlink">
                  {t(`landing.nav.${s.key}`)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <LanguageSwitch className="hidden text-text sm:inline-flex" />
        <ScanLink className="hidden md:inline-flex" />
        <button
          type="button"
          className="grid min-h-touch min-w-touch place-items-center rounded-xl lg:hidden"
          aria-expanded={open}
          aria-controls="lp-menu"
          aria-label={open ? t("landing.nav.close") : t("landing.nav.menu")}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? (
            <X className="size-6" aria-hidden="true" />
          ) : (
            <Menu className="size-6" aria-hidden="true" />
          )}
        </button>
      </div>
      {open && (
        <div
          id="lp-menu"
          className="fixed inset-x-0 bottom-0 top-[var(--nav)] z-40 overflow-y-auto bg-bg text-text lg:hidden"
        >
          <nav aria-label={t("landing.nav.label")} className="lp-wrap flex flex-col gap-2 py-8">
            {SECTIONS.map((s) => (
              <Link
                key={s.id}
                to={`/#${s.id}`}
                onClick={() => setOpen(false)}
                className="lp-link-plain border-b border-border py-4 font-display text-3xl"
              >
                {t(`landing.nav.${s.key}`)}
              </Link>
            ))}
            <Link
              to="/historique"
              className="lp-link-plain border-b border-border py-4 font-display text-3xl"
            >
              {t("nav.history")}
            </Link>
            <LanguageSwitch className="mt-6 self-start" />
            <ScanLink className="mt-4 w-full" onClick={() => setOpen(false)} />
          </nav>
        </div>
      )}
    </header>
  );
}

/** The close and the footer, one section: the last call to scan, the links, the legal row with the copyright and
 * the one credits line for the photographs. `compact` (the other pages): the links and the legal row only, with room
 * under them for the action bar of the flow's steps. */
export function LandingFooter({ compact = false }: { compact?: boolean }) {
  const { t } = useTranslation();
  const year = new Date().getFullYear();
  return (
    <footer className="dark bg-bg text-text">
      <div
        className={cn(
          "lp-wrap grid",
          compact ? "gap-10 pb-32 pt-12" : "gap-16 pb-10 pt-[clamp(6rem,12vh,8rem)]",
        )}
      >
        {!compact && (
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <h2 className="font-display text-[clamp(2.5rem,6vw,5rem)] leading-[1.02] tracking-tight lg:col-span-8">
              {t("landing.close.title")}
            </h2>
            <div className="space-y-6 lg:col-span-4">
              <p className="text-lg text-muted">{t("landing.close.lead")}</p>
              <ScanLink />
            </div>
          </div>
        )}

        <div className={cn("grid gap-10 md:grid-cols-12", !compact && "border-t border-border pt-10")}>
          <div className="space-y-4 md:col-span-5">
            <Mark />
            <p className="max-w-sm text-sm text-muted">{t("app.footer")}</p>
          </div>
          <nav aria-label={t("landing.footer.links")} className="md:col-span-4">
            <ul className="grid grid-cols-2 gap-x-6 gap-y-1">
              {SECTIONS.map((s) => (
                <li key={s.id}>
                  <Link to={`/#${s.id}`} className="lp-footlink">
                    {t(`landing.nav.${s.key}`)}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/historique" className="lp-footlink">
                  <History className="size-4" aria-hidden="true" />
                  {t("nav.history")}
                </Link>
              </li>
              <li>
                <Link to="/a-propos" className="lp-footlink">
                  {t("nav.about")}
                </Link>
              </li>
            </ul>
          </nav>
          <div className="flex flex-col gap-3 md:col-span-3 md:items-end">
            <LanguageSwitch />
            <ThemeSwitch />
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-border pt-6 text-sm text-muted md:flex-row md:items-center md:justify-between">
          <p>{t("landing.footer.rights", { year })}</p>
          <p className="flex flex-wrap gap-x-6 gap-y-1">
            <Link to="/a-propos" className="lp-footlink">
              {t("landing.footer.privacy")}
            </Link>
            <Link to="/credits" className="lp-footlink">
              {t("landing.footer.credits")}
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
