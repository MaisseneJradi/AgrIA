import { useMutation } from "@tanstack/react-query";
import { ArrowRight, Camera, CircleAlert, CircleCheck, ImagePlus, Loader2, ScanLine } from "lucide-react";
import { useEffect, useId, useRef, useState, type DragEvent } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { api } from "@/api/client";
import { Alert, Button } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { Lang } from "@/lib/i18n";
import { dataUrlToBlob, preparePhoto } from "@/lib/image";
import { useOnline } from "@/lib/useOnline";
import { describeError } from "./errors";
import { STEP_PATH } from "./steps";
import { useDiagnosis } from "./store";

/** Step 1 of the flow, inside the home page: the camera (back camera), the gallery, or a photo dropped on the frame
 * (computer). The photo is turned upright and reduced on the device, shown in the scanner frame, then checked at once
 * by /identify: a photo that is not a plant is refused here, in red, before the farmer goes on. The answer is kept in
 * the store, so the crop step does not ask again. Without network, or if the check fails, the crop step does it. */
export function PhotoPicker() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language as Lang;
  const navigate = useNavigate();
  const online = useOnline();
  const photo = useDiagnosis((s) => s.photo);
  const setPhoto = useDiagnosis((s) => s.setPhoto);
  const identify = useDiagnosis((s) => s.identify);
  const setIdentify = useDiagnosis((s) => s.setIdentify);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [over, setOver] = useState(false);
  const camera = useRef<HTMLInputElement>(null);
  const gallery = useRef<HTMLInputElement>(null);
  const ids = { camera: useId(), gallery: useId() };
  const sentFor = useRef<string | null>(null);

  const check = useMutation({
    mutationFn: (dataUrl: string) => api.identify(dataUrlToBlob(dataUrl)),
    // kept only if it is still the photo on screen
    onSuccess: (r, dataUrl) => {
      if (useDiagnosis.getState().photo?.dataUrl === dataUrl) setIdentify(r);
    },
  });
  const { mutate } = check;

  // one check per photo (only once under React's StrictMode)
  useEffect(() => {
    if (photo && !identify && online && sentFor.current !== photo.dataUrl) {
      sentFor.current = photo.dataUrl;
      mutate(photo.dataUrl);
    }
  }, [photo, identify, online, mutate]);

  const refused = identify?.photo_plante === false;
  const checking = check.isPending && !identify;
  const plantName = identify?.sure && !identify.autre_plante ? identify[lang] : null;

  async function onFile(file: File | undefined) {
    if (!file) return;
    setError(null);
    setBusy(true);
    try {
      setPhoto(await preparePhoto(file));
    } catch (e) {
      setError(describeError(e, t).text);
    } finally {
      setBusy(false);
    }
  }

  function onDrop(e: DragEvent) {
    e.preventDefault();
    setOver(false);
    void onFile(e.dataTransfer.files?.[0]);
  }

  const input = (id: string, ref: typeof camera, testId: string, capture?: "environment") => (
    <input
      id={id}
      ref={ref}
      type="file"
      accept="image/*"
      capture={capture}
      className="sr-only"
      tabIndex={-1}
      aria-hidden="true"
      data-testid={testId}
      onChange={(e) => {
        void onFile(e.target.files?.[0]);
        e.target.value = "";
      }}
    />
  );

  return (
    <div className="space-y-4">
      {input(ids.camera, camera, "camera-input", "environment")}
      {input(ids.gallery, gallery, "gallery-input")}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={onDrop}
        className={cn(
          "lp-scanner relative grid aspect-[4/5] w-full sm:aspect-[4/3] place-items-center overflow-hidden rounded-[2rem] border bg-surface p-6 transition-colors",
          refused ? "border-2 border-danger-strong" : over ? "border-accent bg-surface-2" : "border-border",
        )}
      >
        <span aria-hidden="true" className="lp-corner lp-corner--ts" />
        <span aria-hidden="true" className="lp-corner lp-corner--te" />
        <span aria-hidden="true" className="lp-corner lp-corner--bs" />
        <span aria-hidden="true" className="lp-corner lp-corner--be" />
        {photo ? (
          <figure className="absolute inset-3 grid place-items-center overflow-hidden rounded-[1.5rem] bg-black/30">
            <img
              src={photo.dataUrl}
              alt={t("photo.preview")}
              width={photo.width}
              height={photo.height}
              className="max-h-full w-auto object-contain"
            />
            <figcaption className="sr-only">{t("photo.preview")}</figcaption>
            {/* one sweep when the photo arrives, then it rests */}
            <span key={photo.dataUrl} aria-hidden="true" className="lp-sweep" />
            <span
              role="status"
              className={cn(
                "absolute bottom-3 start-3 end-3 flex items-start gap-2 rounded-2xl px-3 py-2 text-sm font-semibold sm:end-auto",
                refused
                  ? "bg-danger-bg text-danger"
                  : identify
                    ? "bg-success-bg text-success"
                    : "bg-bg/90 text-text",
              )}
            >
              {checking ? (
                <Loader2 className="mt-0.5 size-4 shrink-0 animate-spin" aria-hidden="true" />
              ) : refused ? (
                <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              ) : identify ? (
                <CircleCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              ) : (
                <ScanLine className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
              )}
              {checking
                ? t("landing.scan.checking")
                : refused
                  ? t("crop.notPlantTitle")
                  : identify
                    ? plantName
                      ? t("landing.scan.plantName", { name: plantName })
                      : t("landing.scan.plant")
                    : t("landing.scan.ready")}
            </span>
          </figure>
        ) : (
          <div className="relative z-10 flex w-full max-w-md flex-col items-center gap-5 text-center">
            <span className="lp-pulse grid size-16 place-items-center rounded-full bg-accent text-on-accent">
              <ScanLine className="size-8" aria-hidden="true" />
            </span>
            <p className="text-lg font-medium">{t("landing.scan.drop")}</p>
            <div className="grid w-full gap-3 sm:grid-cols-2">
              <Button
                icon={Camera}
                loading={busy}
                onClick={() => camera.current?.click()}
                className="lp-press whitespace-nowrap"
              >
                {busy ? t("photo.preparing") : t("photo.take")}
              </Button>
              <Button
                variant="secondary"
                icon={ImagePlus}
                disabled={busy}
                onClick={() => gallery.current?.click()}
                className="lp-press whitespace-nowrap"
              >
                {t("photo.gallery")}
              </Button>
            </div>
          </div>
        )}
      </div>
      {photo && (
        <div className="flex flex-wrap gap-3">
          <Button
            variant={refused ? "primary" : "secondary"}
            icon={Camera}
            onClick={() => camera.current?.click()}
            loading={busy}
            className={cn("lp-press", refused && "flex-1")}
          >
            {refused ? t("crop.retake") : t("photo.change")}
          </Button>
          {!refused && (
            <Button
              iconEnd={ArrowRight}
              mirrorIcon
              disabled={checking}
              onClick={() => navigate(STEP_PATH.crop)}
              className="lp-press flex-1"
            >
              {t("nav.continue")}
            </Button>
          )}
        </div>
      )}
      {refused && (
        <Alert tone="danger" title={t("crop.notPlantTitle")}>
          {t("crop.notPlant")}
        </Alert>
      )}
      {error && <Alert tone="warning">{error}</Alert>}
    </div>
  );
}
