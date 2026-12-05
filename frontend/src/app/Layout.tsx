import { FlaskConical, History } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link, Outlet, useLocation } from "react-router-dom";
import { useHealth } from "@/api/queries";
import { Alert, LanguageSwitch } from "@/components/ui";
import { LandingFooter, Mark } from "@/features/landing/LandingChrome";
import { useOnline } from "@/lib/useOnline";

/** The pages after the home page (the steps of the flow, history, about, admin, credits), in the design of the
 * site: the same header and footer, the page on the cream ground, the language always visible. */
export function Layout() {
  const { t } = useTranslation();
  const online = useOnline();
  const health = useHealth();
  // the steps of the flow have their own full-width band (StepPage); the other pages sit in a column
  const step = ["/culture", "/precisions", "/reponse"].includes(useLocation().pathname);
  return (
    <div className="lp flex min-h-dvh flex-col bg-bg">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:start-2 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-surface focus:p-3"
      >
        {t("app.skip")}
      </a>
      <header className="sticky top-0 z-30 h-[var(--nav)] border-b border-border/60 bg-bg/90 text-text backdrop-blur-lg print:static print:border-0">
        <div className="lp-wrap flex h-full items-center gap-3">
          <Link to="/" aria-label={t("landing.nav.home")} className="lp-link-plain me-auto min-h-touch">
            <Mark />
          </Link>
          <Link to="/historique" className="lp-navlink hidden sm:inline-flex print:hidden">
            <History className="size-5" aria-hidden="true" />
            {t("nav.history")}
          </Link>
          <LanguageSwitch className="print:hidden" />
        </div>
      </header>
      {health.data?.mode_test && (
        <div role="status" className="bg-warning-bg text-warning print:hidden">
          <p className="lp-wrap flex items-center gap-2 py-2 font-semibold">
            <FlaskConical className="size-5 shrink-0" aria-hidden="true" />
            {t("test.banner")}
          </p>
        </div>
      )}
      <main
        id="main"
        className={step ? "w-full flex-1" : "mx-auto w-full max-w-3xl flex-1 px-6 pb-16 pt-8 sm:pt-12"}
      >
        {!online && (
          <div className={step ? "lp-wrap pt-4" : undefined}>
            <Alert tone="danger" className="mb-4">
              {t("net.offline")}
            </Alert>
          </div>
        )}
        <Outlet />
      </main>
      <div className="print:hidden">
        <LandingFooter compact />
      </div>
    </div>
  );
}
