import { useEffect, useRef, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Stepper } from "@/components/ui";
import { PHOTOS, photoSrc, photoSrcSet } from "@/features/landing/photos";
import { cn } from "@/lib/cn";
import { STEP_IDS, type StepId } from "./steps";
import { useDiagnosis } from "./store";

/** One step of the flow, in the design of the home page's scanner: a green band with where we are, a title that gets
 * the focus when the step opens (screen readers and keyboard start at the top of the new step) and the farmer's photo
 * in a frame seen in depth; then the content on a panel that rises out of the band, its blocks one after the other;
 * the actions at the bottom of the screen. `scanning`: the server is working on the photo (a line sweeps it). */
export function StepPage({
  step,
  title,
  children,
  actions,
  scanning = false,
}: {
  step: StepId;
  title: string;
  children: ReactNode;
  actions?: ReactNode;
  scanning?: boolean;
}) {
  const { t } = useTranslation();
  const heading = useRef<HTMLHeadingElement>(null);
  const photo = useDiagnosis((s) => s.photo);
  useEffect(() => {
    heading.current?.focus();
  }, [step]);
  const steps = STEP_IDS.map((id) => ({ id, label: t(`steps.${id}`) }));
  return (
    <div className="pb-28 print:pb-0">
      <section className="fx-band dark relative overflow-hidden bg-bg text-text print:bg-transparent">
        {/* the farm of the home page, behind a green veil: the steps stay in the same place as the first screen */}
        <img
          src={photoSrc(PHOTOS.rangs, 1280)}
          srcSet={photoSrcSet(PHOTOS.rangs)}
          sizes="100vw"
          alt=""
          aria-hidden="true"
          decoding="async"
          className="fx-band__photo absolute inset-0 size-full object-cover print:hidden"
        />
        <span aria-hidden="true" className="fx-band__veil absolute inset-0 print:hidden" />
        <span aria-hidden="true" className="fx-band__glow" />
        <div className="lp-wrap relative grid items-center gap-8 pb-24 pt-8 sm:pt-12 md:grid-cols-[1fr_auto] md:gap-12">
          <div className="space-y-6">
            <Stepper
              steps={steps}
              current={STEP_IDS.indexOf(step)}
              className="lp-enter max-w-xl print:hidden"
            />
            <h1
              ref={heading}
              tabIndex={-1}
              className="lp-enter font-display text-4xl font-normal leading-[1.05] tracking-tight focus:outline-none focus-visible:ring-0 focus-visible:ring-offset-0 sm:text-5xl"
            >
              {title}
            </h1>
          </div>
          {photo && (
            <div className="fx-photo3d mx-auto md:mx-0" data-scanning={scanning || undefined}>
              {scanning && (
                <>
                  <span aria-hidden="true" className="fx-orbit" />
                  <span aria-hidden="true" className="fx-orbit fx-orbit--2" />
                </>
              )}
              <div className="fx-photo3d__card">
                <img
                  src={photo.dataUrl}
                  alt={t("photo.preview")}
                  width={photo.width}
                  height={photo.height}
                  className="size-full object-cover"
                />
                <span aria-hidden="true" className="lp-corner lp-corner--ts" />
                <span aria-hidden="true" className="lp-corner lp-corner--te" />
                <span aria-hidden="true" className="lp-corner lp-corner--bs" />
                <span aria-hidden="true" className="lp-corner lp-corner--be" />
                {scanning && <span aria-hidden="true" className="fx-scanloop" />}
              </div>
            </div>
          )}
        </div>
      </section>
      <div className="relative z-10 mx-auto -mt-16 max-w-3xl px-4 sm:px-6">
        <div key={step} className={cn("fx-sheet space-y-5 p-5 sm:p-8")}>
          {children}
        </div>
      </div>
      {actions && (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-bg px-6 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-12px_30px_-20px_rgb(18_38_27/0.35)] print:hidden">
          <div className="mx-auto flex max-w-3xl gap-3">{actions}</div>
        </div>
      )}
    </div>
  );
}
