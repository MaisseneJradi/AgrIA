import { forwardRef, type CSSProperties } from "react";
import { useTranslation } from "react-i18next";
import { ScanLink } from "./LandingChrome";
import { PHOTOS, photoSrc, photoSrcSet } from "./photos";

/** The words of the first screen: the h1, the lead, the two actions, four facts from the README. They enter once on
 * load; in the live scene they leave as the camera moves in. */
export const HeroContent = forwardRef<HTMLDivElement>(function HeroContent(_, ref) {
  const { t } = useTranslation();
  const facts = ["crops", "problems", "languages", "list"] as const;
  return (
    <div
      ref={ref}
      className="lp-wrap relative z-10 flex h-full flex-col pb-6 pt-[calc(var(--nav)+clamp(1.5rem,6vh,4rem))] text-brand-green"
    >
      <div className="max-w-4xl">
        <h1
          id="hero-title"
          className="lp-enter font-display text-[clamp(2.1rem,4.6vw,4.1rem)] leading-[1.05] tracking-[-0.025em]"
        >
          {t("landing.hero.title")}
        </h1>
        <p
          className="lp-enter mt-6 max-w-2xl text-lg font-medium leading-relaxed sm:text-xl"
          style={{ "--d": "120ms" } as CSSProperties}
        >
          {t("landing.hero.lead")}
        </p>
        <div className="lp-enter mt-8 flex flex-wrap gap-3" style={{ "--d": "220ms" } as CSSProperties}>
          <ScanLink />
          <a href="#fonctionnement" className="lp-btn lp-btn--glass">
            {t("landing.hero.second")}
          </a>
        </div>
      </div>
      <dl
        className="lp-enter mt-auto grid grid-cols-2 gap-px overflow-hidden rounded-3xl bg-brand-green/10 text-brand-green backdrop-blur-md lg:grid-cols-4"
        style={{ "--d": "360ms" } as CSSProperties}
      >
        {facts.map((f) => (
          <div key={f} className="flex flex-col-reverse gap-1 bg-brand-cream/85 p-4 sm:p-5">
            <dt className="text-sm text-[#3B4D41]">{t(`landing.hero.facts.${f}Label`)}</dt>
            <dd className="font-display text-xl tracking-tight sm:text-2xl">
              {t(`landing.hero.facts.${f}`)}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
});

/** Reduced motion: the first screen as a still photograph with its words. */
export function HeroStill() {
  const p = PHOTOS.rangs;
  return (
    <section aria-labelledby="hero-title" className="relative isolate h-svh min-h-[40rem] overflow-hidden">
      <img
        src={photoSrc(p)}
        srcSet={photoSrcSet(p)}
        sizes="100vw"
        alt=""
        aria-hidden="true"
        decoding="async"
        className="absolute inset-0 -z-10 size-full object-cover"
      />
      <span aria-hidden="true" className="lp-hero__veil absolute inset-0 -z-10" />
      <HeroContent />
    </section>
  );
}
