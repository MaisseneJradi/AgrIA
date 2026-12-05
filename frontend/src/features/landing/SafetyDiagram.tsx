import { useTranslation } from "react-i18next";
import { cn } from "@/lib/cn";

/** The path of a case through the agents (README, Architecture): one input, the Coordinator, three lanes working on
 * the same file, the Verifier, then the answer or the CRDA. Pulses run three rounds along the lines, then rest. */
export function SafetyDiagram({ className }: { className?: string }) {
  const { t } = useTranslation();
  const node = (key: string, tone: "plain" | "main" | "check" = "plain") => (
    <div className={cn("lp-node", tone === "main" && "lp-node--main", tone === "check" && "lp-node--check")}>
      {t(`landing.safety.nodes.${key}`)}
    </div>
  );
  return (
    <div
      role="img"
      aria-label={t("landing.safety.diagramLabel")}
      className={cn("lp-diagram rounded-[2rem] bg-surface p-6 sm:p-10", className)}
    >
      <div className="flex flex-col items-stretch gap-0 lg:flex-row lg:items-center">
        {node("input")}
        <Line />
        {node("coordinator", "main")}
        <Line />
        <div className="grid gap-3">
          {node("diagnosis")}
          {node("phyto")}
          {node("agronomy")}
        </div>
        <Line />
        {node("verifier", "check")}
        <Line />
        <div className="grid gap-3">
          {node("answer", "main")}
          <div className="lp-node lp-node--muted">{t("landing.safety.nodes.crda")}</div>
        </div>
      </div>
    </div>
  );
}

function Line() {
  return (
    <span aria-hidden="true" className="lp-line">
      <span className="lp-line__pulse" />
    </span>
  );
}
