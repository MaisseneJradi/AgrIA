import { FlaskConical } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Outlet } from "react-router-dom";
import { DEMO } from "@/api/client";
import { QueueSender } from "@/features/queue/QueueSender";

/** Every page: the queue of photos waiting for the network is sent from anywhere in the app. In demo mode (no
 * backend, recorded answers) a badge says so on every page: the answers are examples, not a diagnosis. */
export function Root() {
  const { t } = useTranslation();
  return (
    <>
      <QueueSender />
      {DEMO && (
        <p
          role="note"
          className="fixed end-3 top-20 z-50 inline-flex items-center gap-2 rounded-full bg-warning-bg px-3 py-1.5 text-sm font-semibold text-warning shadow-card print:hidden"
        >
          <FlaskConical className="size-4" aria-hidden="true" />
          {t("demo.badge")}
        </p>
      )}
      <Outlet />
    </>
  );
}
