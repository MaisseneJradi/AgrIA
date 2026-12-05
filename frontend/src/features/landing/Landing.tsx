import {
  BookOpenCheck,
  Check,
  Download,
  Focus,
  Languages,
  Leaf,
  MessagesSquare,
  MonitorX,
  ShieldCheck,
  Sun,
  WifiOff,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";
import { useHealth } from "@/api/queries";
import { Alert, ConfidenceBadge, Stepper } from "@/components/ui";
import { cropIcon } from "@/features/diagnosis/crops";
import { PhotoPicker } from "@/features/diagnosis/PhotoPicker";
import { STEP_IDS } from "@/features/diagnosis/steps";
import { useOnline } from "@/lib/useOnline";
import { LandingFooter, LandingNav } from "./LandingChrome";
import { PHOTOS, photoSrc, photoSrcSet } from "./photos";
import { SafetyDiagram } from "./SafetyDiagram";
import { ZoomScan } from "./ZoomScan";

/** The 14 crops of the project, in the order of /cultures (names in the locales: the page works offline). */
export const CROPS = [
  "tomato",
  "olive",
  "citrus",
  "pepper",
  "potato",
  "grape",
  "datepalm",
  "wheat",
  "corn",
  "apple",
  "peach",
  "cherry",
  "strawberry",
  "squash",
] as const;

const TIPS: Array<{ key: string; icon: LucideIcon }> = [
  { key: "tipLeaf", icon: Leaf },
  { key: "tipClose", icon: Focus },
  { key: "tipLight", icon: Sun },
  { key: "tipNoScreen", icon: MonitorX },
];

const FIELD: Array<{ key: string; icon: LucideIcon }> = [
  { key: "offline", icon: WifiOff },
  { key: "dialect", icon: MessagesSquare },
  { key: "history", icon: BookOpenCheck },
  { key: "install", icon: Download },
];

/** The home page: the hero and the zoom from the field to the leaf (one scene), the scanner (step 1 of the flow),
 * then how the answer looks, the safety rules, the crops, the field use, the offers. */
export default function Landing() {
  const { t } = useTranslation();
  const { hash, key } = useLocation();

  useEffect(() => {
    document.title = t("landing.meta.title");
  }, [t]);

  // a link to a section (header, footer, from any page) lands on it; a step of the flow sends the farmer back to
  // "/#scan": the scanner, its heading focused
  useEffect(() => {
    if (!hash) return;
    if (hash === "#scan") {
      const heading = document.getElementById("scan-title");
      heading?.scrollIntoView?.({ block: "start" });
      heading?.focus({ preventScroll: true });
      return;
    }
    document.getElementById(hash.slice(1))?.scrollIntoView?.({ block: "start" });
  }, [hash, key]);

  return (
    <div className="lp">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:start-2 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-surface focus:p-3"
      >
        {t("app.skip")}
      </a>
      <LandingNav />
      <main id="main">
        <ZoomScan />
        <ScanSection />
        <HowItWorks />
        <Safety />
        <Crops />
        <Field />
        <Offers />
      </main>
      <LandingFooter />
    </div>
  );
}

function ScanSection() {
  const { t } = useTranslation();
  const online = useOnline();
  const health = useHealth();
  const heading = useRef<HTMLHeadingElement>(null);
  const steps = STEP_IDS.map((id) => ({ id, label: t(`steps.${id}`) }));
  return (
    <section id="scan" aria-labelledby="scan-title" className="lp-section dark bg-bg text-text">
      {/* phone: the words, the scanner, then the steps and tips; computer: the scanner on the right of both */}
      <div className="lp-wrap grid gap-10 lg:grid-cols-12 lg:gap-x-12">
        <div className="space-y-4 lg:col-span-5">
          <h2 id="scan-title" ref={heading} tabIndex={-1} className="lp-h2 focus:outline-none">
            {t("photo.title")}
          </h2>
          <p className="text-lg text-muted">{t("landing.scan.lead")}</p>
        </div>
        <div className="space-y-4 lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1">
          {health.data?.mode_test && <Alert tone="warning">{t("test.banner")}</Alert>}
          {!online && <Alert tone="danger">{t("net.offline")}</Alert>}
          <PhotoPicker />
        </div>
        <div className="space-y-8 lg:col-span-5 lg:col-start-1 lg:row-start-2">
          <Stepper steps={steps} current={0} />
          <div>
            <h3 className="font-sans text-base font-semibold">{t("photo.tipsTitle")}</h3>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
              {TIPS.map(({ key, icon: Icon }) => (
                <li key={key} className="flex items-center gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-success-bg text-success">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <span>{t(`photo.${key}`)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

function HowItWorks() {
  const { t } = useTranslation();
  const steps = ["photo", "crop", "context", "answer"] as const;
  return (
    <section id="fonctionnement" aria-labelledby="how-title" className="lp-section bg-bg">
      <div className="lp-wrap grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <h2 id="how-title" className="lp-h2">
            {t("landing.how.title")}
          </h2>
          <p className="lp-lead mt-4">{t("landing.how.lead")}</p>
          <ol className="mt-10 space-y-6">
            {steps.map((s, i) => (
              <li key={s} className="grid grid-cols-[3rem_1fr] gap-4">
                <span className="grid size-12 place-items-center rounded-full border border-border font-display text-xl">
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-sans text-lg font-semibold">{t(`landing.how.${s}Title`)}</h3>
                  <p className="mt-1 text-muted">{t(`landing.how.${s}`)}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div className="lg:col-span-5 lg:col-start-8">
          <AnswerMock />
        </div>
      </div>
    </section>
  );
}

/** A real answer of the API (tests/e2e/fixtures/api.json, "conseil_fr"), drawn as the app shows it. */
function AnswerMock() {
  const { t } = useTranslation();
  const rows = ["dose", "phi", "frac"] as const;
  return (
    <figure className="lp-device mx-auto w-full max-w-sm" aria-label={t("landing.how.mock.label")} role="img">
      <div className="flex items-center justify-between border-b border-border px-5 py-3 text-sm">
        <span className="font-display text-lg">{t("app.name")}</span>
        <span className="text-muted">{t("landing.how.mock.crop")}</span>
      </div>
      <div className="space-y-3 p-4">
        <div className="rounded-2xl border border-border bg-surface p-4">
          <p className="text-sm text-muted">{t("cards.diagnostic")}</p>
          <p className="mt-1 font-display text-xl leading-snug">{t("landing.how.mock.disease")}</p>
          <ConfidenceBadge level="sur" className="mt-3 text-sm" />
        </div>
        <div className="rounded-2xl border border-border bg-surface p-4">
          <p className="text-sm text-muted">{t("landing.how.mock.products")}</p>
          <p className="mt-1 font-semibold">{t("landing.how.mock.product")}</p>
          <dl className="mt-3 space-y-2 text-sm">
            {rows.map((r) => (
              <div key={r} className="flex justify-between gap-4 border-t border-border pt-2">
                <dt className="text-muted">{t(`landing.how.mock.${r}Label`)}</dt>
                <dd className="font-medium">{t(`landing.how.mock.${r}`)}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="flex items-start gap-3 rounded-2xl bg-warning-bg p-4 text-sm text-warning">
          <ShieldCheck className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          <p>{t("landing.how.mock.safety")}</p>
        </div>
      </div>
    </figure>
  );
}

function Safety() {
  const { t } = useTranslation();
  const facts = ["rules", "unlisted", "crda"] as const;
  return (
    <section id="securite" aria-labelledby="safety-title" className="lp-section bg-surface-2">
      <div className="lp-wrap">
        <div className="grid gap-6 lg:grid-cols-12">
          <h2 id="safety-title" className="lp-h2 lg:col-span-6">
            {t("landing.safety.title")}
          </h2>
          <p className="lp-lead lg:col-span-5 lg:col-start-8 lg:pt-3">{t("landing.safety.lead")}</p>
        </div>
        <SafetyDiagram className="mt-12" />
        <ul className="mt-10 grid gap-6 md:grid-cols-3">
          {facts.map((f) => (
            <li key={f} className="border-t border-text/20 pt-4">
              <p className="font-display text-4xl tracking-tight">{t(`landing.safety.${f}Value`)}</p>
              <p className="mt-2 text-muted">{t(`landing.safety.${f}`)}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Crops() {
  const { t } = useTranslation();
  const p = PHOTOS.olivier;
  const stats = ["diseases", "deficiencies", "fruits"] as const;
  return (
    <section id="cultures" aria-labelledby="crops-title" className="lp-section bg-bg">
      <div className="lp-wrap grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <div className="lp-frame aspect-[4/5] lg:aspect-auto lg:h-full">
            <img
              src={photoSrc(p, 960)}
              srcSet={photoSrcSet(p)}
              sizes="(min-width: 1024px) 50vw, 100vw"
              alt={t("landing.crops.alt")}
              loading="lazy"
              decoding="async"
              className="lp-photo size-full object-cover"
            />
          </div>
        </div>
        <div className="lg:col-span-6">
          <h2 id="crops-title" className="lp-h2">
            {t("landing.crops.title")}
          </h2>
          <p className="lp-lead mt-4">{t("landing.crops.lead")}</p>
          <ul className="mt-8 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {CROPS.map((code) => {
              const Icon = cropIcon(code);
              return (
                <li
                  key={code}
                  className="flex min-h-touch items-center gap-2.5 rounded-2xl bg-surface px-3 py-2"
                >
                  <Icon className="size-5 shrink-0 text-success" aria-hidden="true" />
                  <span className="text-sm font-medium sm:text-base">{t(`landing.crops.names.${code}`)}</span>
                </li>
              );
            })}
          </ul>
          <dl className="mt-8 grid grid-cols-3 gap-4 border-t border-border pt-6">
            {stats.map((s) => (
              <div key={s} className="flex flex-col-reverse gap-1">
                <dt className="text-sm text-muted">{t(`landing.crops.${s}Label`)}</dt>
                <dd className="font-display text-4xl tracking-tight">{t(`landing.crops.${s}`)}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

function Field() {
  const { t } = useTranslation();
  const p = PHOTOS.feuilleEnroulee;
  return (
    <section id="terrain" aria-labelledby="field-title" className="lp-section bg-surface-2">
      <div className="lp-wrap">
        <h2 id="field-title" className="lp-h2 max-w-3xl">
          {t("landing.field.title")}
        </h2>
        <p className="lp-lead mt-4">{t("landing.field.lead")}</p>
        <div className="mt-12 grid gap-6 lg:grid-cols-12">
          <div className="lp-frame aspect-[4/3] lg:col-span-5 lg:aspect-auto">
            <img
              src={photoSrc(p, 1280)}
              srcSet={photoSrcSet(p)}
              sizes="(min-width: 1024px) 42vw, 100vw"
              alt={t("landing.field.alt")}
              loading="lazy"
              decoding="async"
              className="lp-photo size-full object-cover"
            />
          </div>
          <ul className="grid gap-6 sm:grid-cols-2 lg:col-span-7">
            {FIELD.map(({ key, icon: Icon }) => (
              <li key={key} className="lp-card p-6">
                <span className="grid size-12 place-items-center rounded-2xl bg-brand-leaf/40 text-success">
                  <Icon className="size-6" aria-hidden="true" />
                </span>
                <h3 className="mt-5 font-sans text-lg font-semibold">{t(`landing.field.${key}Title`)}</h3>
                <p className="mt-2 text-muted">{t(`landing.field.${key}`)}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

const MAIL = "contact@agria.example";

function Offers() {
  const { t } = useTranslation();
  const plans = [
    { key: "farmer", featured: true, cta: null },
    { key: "coop", featured: false, cta: "demo" },
    { key: "partners", featured: false, cta: "write" },
  ] as const;
  return (
    <section id="offres" aria-labelledby="offers-title" className="lp-section bg-bg">
      <div className="lp-wrap">
        <h2 id="offers-title" className="lp-h2 max-w-3xl">
          {t("landing.offers.title")}
        </h2>
        <p className="lp-lead mt-4">{t("landing.offers.lead")}</p>
        <ul className="mt-12 grid gap-6 lg:grid-cols-3">
          {plans.map(({ key, featured, cta }) => {
            const items = t(`landing.offers.${key}.items`, { returnObjects: true }) as string[];
            return (
              <li
                key={key}
                className={
                  featured ? "lp-card lp-card--featured flex flex-col p-8" : "lp-card flex flex-col p-8"
                }
              >
                <h3 className="font-sans text-lg font-semibold">{t(`landing.offers.${key}.name`)}</h3>
                <p className="mt-3 font-display text-4xl tracking-tight">
                  {t(`landing.offers.${key}.price`)}
                </p>
                <p className="mt-2 text-sm opacity-80">{t(`landing.offers.${key}.note`)}</p>
                <ul className="mt-6 flex-1 space-y-3">
                  {items.map((it) => (
                    <li key={it} className="flex gap-3">
                      <Check className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
                      <span>{it}</span>
                    </li>
                  ))}
                </ul>
                {cta && (
                  <a
                    href={`mailto:${MAIL}?subject=${encodeURIComponent(t(`landing.offers.${key}.subject`))}`}
                    className="lp-btn lp-btn--outline mt-8 self-start"
                  >
                    {t(`landing.offers.${cta}`)}
                  </a>
                )}
              </li>
            );
          })}
        </ul>
        <p className="mt-6 flex items-center gap-2 text-sm text-muted">
          <Languages className="size-4" aria-hidden="true" />
          {t("landing.offers.languages")}
        </p>
      </div>
    </section>
  );
}
