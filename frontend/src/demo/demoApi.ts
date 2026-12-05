// Demo mode (VITE_DEMO=true, `npm run demo`): the app runs without the backend and its models. Every route answers
// with a REAL answer of the backend, recorded on 27/11/2026 (copy of tests/e2e/fixtures/api.json): a tomato leaf
// with alternaria. The page says it is a demo (DemoBadge): the answers are examples, never a diagnosis of the photo.
import answers from "./api-answers.json";

/** a short wait, so the loading states show as they do with the real server */
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function demoRequest(path: string, init: RequestInit = {}): Promise<unknown> {
  const form = init.body instanceof FormData ? init.body : null;
  switch (path) {
    case "/health":
      return { statut: "ok", modeles: [], device: "demo", mode_test: false, admin: false };
    case "/cultures":
      return answers.cultures;
    case "/gouvernorats":
      return answers.gouvernorats;
    case "/identify":
      await wait(1400);
      return answers.identify_tomate;
    case "/diagnose":
      await wait(2600);
      return form?.get("langue") === "ar" ? answers.conseil_ar : answers.conseil_fr;
    case "/feedback":
      return { ok: true, id: "demo" };
    default:
      throw new Error(`demo: no answer for ${path}`);
  }
}
