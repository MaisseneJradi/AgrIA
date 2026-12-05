import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ConfidenceBadge } from "@/components/ui";
import { cn } from "@/lib/cn";
import { coverPoint } from "./geometry";
import { HeroContent, HeroStill } from "./Hero";
import { PHOTOS, photoSrc, photoSrcSet, type Photo } from "./photos";
import { useReducedMotion } from "./useReducedMotion";

const CHAPTERS = [1, 2, 3] as const;
/** one camera move: the greenhouse rows, one plant, one leaf */
const LAYERS = [PHOTOS.rangs, PHOTOS.serre, PHOTOS.feuille] as const;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
/** progress of p between a and b, 0 before, 1 after */
const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
/** one zoom speed for the whole move: x3 every 0.36 of the scroll, so the camera never slows between photographs */
const K = Math.log(3) / 0.36;
const BLUR = 8;

/** [opacity, scale, blur px] of each photograph at the scroll progress p (0 at the top of the page, 1 at the end of
 * the scene). The outgoing photograph keeps zooming and blurs while the next one comes in sharp, at the same speed:
 * it reads as one camera moving forward, never as a cut. */
function layerStates(p: number): Array<[number, number, number]> {
  return [
    [1 - seg(p, 0.28, 0.36), Math.exp(K * p), BLUR * seg(p, 0.26, 0.36)],
    [
      seg(p, 0.28, 0.36) * (1 - seg(p, 0.58, 0.66)),
      Math.exp(K * Math.max(0, p - 0.28)),
      BLUR * (1 - seg(p, 0.28, 0.36) + seg(p, 0.56, 0.66)),
    ],
    [seg(p, 0.58, 0.66), 1 + 0.35 * ease(seg(p, 0.58, 0.82)), BLUR * (1 - seg(p, 0.58, 0.66))],
  ];
}

/** The first screen and the page's scroll moment, one scene: the hero over the greenhouse rows, then, as the page
 * scrolls, the camera moves in to one plant, to one leaf, and the scan finds the brown spot. The stage is pinned with
 * position: sticky inside its own section (four screens); every word is in the HTML from the start. Under reduced
 * motion: the still hero, then three still chapters. */
export function ZoomScan() {
  const reduced = useReducedMotion();
  return reduced ? (
    <>
      <HeroStill />
      <ZoomStill />
    </>
  ) : (
    <ZoomLive />
  );
}

function ZoomLive() {
  const { t } = useTranslation();
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const hero = useRef<HTMLDivElement>(null);
  const veil = useRef<HTMLSpanElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const layers = useRef<Array<HTMLImageElement | null>>([]);
  const scan = useRef<HTMLDivElement>(null);
  const reticle = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const exit = useRef<HTMLSpanElement>(null);
  const [chapter, setChapter] = useState(0);

  useEffect(() => {
    let frame = 0;
    const apply = () => {
      frame = 0;
      const s = section.current;
      const st = stage.current;
      if (!s || !st) return;
      const rect = s.getBoundingClientRect();
      const run = rect.height - window.innerHeight;
      const p = run > 0 ? clamp(-rect.top / run) : 0;
      const W = st.clientWidth;
      const H = st.clientHeight;

      // the hero's words leave first, the chapters' panel takes their place
      const out = seg(p, 0.02, 0.12);
      if (hero.current) {
        hero.current.style.opacity = (1 - out).toFixed(3);
        hero.current.style.transform = `translateY(${(-60 * out).toFixed(1)}px)`;
        hero.current.toggleAttribute("inert", out > 0.5);
      }
      if (veil.current) veil.current.style.opacity = (1 - out).toFixed(3);
      if (panel.current) {
        const inn = seg(p, 0.12, 0.18);
        panel.current.style.opacity = inn.toFixed(3);
        panel.current.style.transform = `translateY(${(24 * (1 - inn)).toFixed(1)}px)`;
        panel.current.toggleAttribute("inert", inn < 0.5);
      }

      layerStates(p).forEach(([opacity, scale, blur], i) => {
        const el = layers.current[i];
        const photo = LAYERS[i];
        if (!el || !photo) return;
        const [ox, oy] = coverPoint(W, H, photo.ratio, photo.focus, photo.focus);
        el.style.transformOrigin = `${ox}px ${oy}px`;
        el.style.transform = `scale(${scale.toFixed(4)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : "none";
        el.style.visibility = opacity > 0 ? "visible" : "hidden";
      });

      const q = seg(p, 0.8, 0.92);
      if (scan.current) {
        scan.current.style.setProperty("--q", q.toFixed(4));
        scan.current.style.opacity = (seg(p, 0.76, 0.8) * (q < 1 ? 1 : 0.35)).toFixed(3);
      }
      if (reticle.current) {
        const [x, y] = coverPoint(W, H, PHOTOS.feuille.ratio, PHOTOS.feuille.focus, PHOTOS.feuille.focus);
        const r = seg(p, 0.9, 0.95);
        reticle.current.style.left = `${x}px`;
        reticle.current.style.top = `${y}px`;
        reticle.current.style.opacity = r.toFixed(3);
        reticle.current.style.setProperty("--r", ease(r).toFixed(4));
        reticle.current.dataset.found = p > 0.95 ? "true" : "false";
      }
      // the foot of the scene turns to the green of the scanner below: no edge between the two
      if (exit.current) exit.current.style.opacity = seg(p, 0.9, 1).toFixed(3);
      if (bar.current) bar.current.style.transform = `scaleX(${seg(p, 0.12, 1).toFixed(4)})`;
      setChapter(p < 0.4 ? 0 : p < 0.68 ? 1 : 2);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(apply);
    };
    apply();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section
      ref={section}
      id="parcours"
      aria-labelledby="hero-title"
      data-moment="zoom-scan"
      className="relative h-[400svh] bg-brand-cream"
    >
      <div ref={stage} className="sticky top-0 h-svh overflow-hidden">
        {LAYERS.map((photo, i) => (
          <img
            key={photo.id}
            ref={(el) => {
              layers.current[i] = el;
            }}
            src={photoSrc(photo)}
            srcSet={photoSrcSet(photo)}
            sizes="100vw"
            alt={t(`landing.zoom.alt${i + 1}`)}
            loading={i === 0 ? "eager" : "lazy"}
            decoding="async"
            className="absolute inset-0 size-full object-cover will-change-transform"
            style={{
              opacity: i === 0 ? 1 : 0,
              // the point the camera moves to stays at the same place of the screen, whatever its shape
              objectPosition: `${photo.focus[0] * 100}% ${photo.focus[1] * 100}%`,
            }}
          />
        ))}
        <span ref={veil} aria-hidden="true" className="lp-hero__veil absolute inset-0" />
        <span
          ref={exit}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-b from-transparent to-brand-green"
          style={{ opacity: 0 }}
        />
        <div ref={scan} aria-hidden="true" className="lp-scan" style={{ opacity: 0 }}>
          <span className="lp-scan__line" />
        </div>
        <div
          ref={reticle}
          aria-hidden="true"
          className="lp-reticle"
          style={{ opacity: 0 }}
          data-found="false"
        >
          <span className="lp-reticle__box" />
          <span className="lp-reticle__label">
            <span className="lp-reticle__searching">{t("landing.zoom.scanning")}</span>
            <span className="lp-reticle__found">
              <span className="block font-semibold">{t("landing.zoom.result")}</span>
              <ConfidenceBadge level="probable" className="mt-2 text-sm" />
            </span>
          </span>
        </div>

        <div className="absolute inset-0">
          <HeroContent ref={hero} />
        </div>

        {/* phone: the panel sits at the foot, so the scan in the middle stays in view */}
        <div
          ref={panel}
          className="lp-wrap absolute inset-x-0 bottom-5 z-10 sm:bottom-auto sm:top-[calc(var(--nav)+1.5rem)]"
          style={{ opacity: 0 }}
        >
          <div className="max-w-md rounded-3xl bg-brand-cream/90 p-5 text-brand-green shadow-card backdrop-blur-md sm:p-8">
            <h2 className="font-display text-2xl leading-tight tracking-tight sm:text-4xl">
              {t("landing.zoom.title")}
            </h2>
            <ol className="mt-5 grid">
              {CHAPTERS.map((n, i) => (
                <li
                  key={n}
                  className={cn(
                    "col-start-1 row-start-1 transition-[opacity,transform] duration-500 ease-out",
                    chapter === i
                      ? "translate-y-0 opacity-100"
                      : "pointer-events-none translate-y-2 opacity-0",
                  )}
                  aria-current={chapter === i ? "step" : undefined}
                >
                  <p className="text-sm font-medium text-[#4A5C50]">
                    {t("landing.zoom.step", { n, total: 3 })}
                  </p>
                  <h3 className="mt-1 font-sans text-xl font-semibold">{t(`landing.zoom.ch${n}Title`)}</h3>
                  <p className="mt-2 text-base leading-relaxed">{t(`landing.zoom.ch${n}`)}</p>
                </li>
              ))}
            </ol>
            <span
              aria-hidden="true"
              className="mt-6 block h-1 overflow-hidden rounded-full bg-brand-green/15"
            >
              <span
                ref={bar}
                className="block h-full origin-[0] rounded-full bg-brand-green rtl:origin-[100%]"
                style={{ transform: "scaleX(0)" }}
              />
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

function ZoomStill() {
  const { t } = useTranslation();
  return (
    <section
      id="parcours"
      aria-labelledby="parcours-title"
      data-moment="zoom-scan"
      data-moment-still="reduced"
      className="lp-section bg-bg"
    >
      <div className="lp-wrap">
        <h2 id="parcours-title" className="lp-h2">
          {t("landing.zoom.title")}
        </h2>
        <ol className="mt-10 grid gap-6 md:grid-cols-3">
          {CHAPTERS.map((n, i) => {
            const photo: Photo = LAYERS[i] ?? PHOTOS.feuille;
            return (
              <li key={n} className="lp-card overflow-hidden">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <img
                    src={photoSrc(photo, 640)}
                    srcSet={photoSrcSet(photo)}
                    sizes="(min-width: 768px) 33vw, 100vw"
                    alt={t(`landing.zoom.alt${n}`)}
                    loading="lazy"
                    decoding="async"
                    className="lp-photo size-full object-cover"
                  />
                </div>
                <div className="p-6">
                  <p className="text-sm font-medium text-muted">{t("landing.zoom.step", { n, total: 3 })}</p>
                  <h3 className="mt-1 font-sans text-xl font-semibold">{t(`landing.zoom.ch${n}Title`)}</h3>
                  <p className="mt-2 text-muted">{t(`landing.zoom.ch${n}`)}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
