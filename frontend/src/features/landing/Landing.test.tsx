import { fireEvent, screen, within } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useDiagnosis } from "@/features/diagnosis/store";
import fr from "@/locales/fr.json";
import { identifyNotPlant, identifySure } from "@/test/fixtures";
import { renderApp } from "@/test/render";
import { server } from "@/test/server";
import { coverPoint } from "./geometry";
import { CROPS } from "./Landing";
import { PHOTOS, photoSrc, photoSrcSet } from "./photos";

// the canvas of jsdom cannot decode images: the preparation of the photo is replaced (tested in lib/image.test.ts)
vi.mock("@/lib/image", async (orig) => ({
  ...(await orig<typeof import("@/lib/image")>()),
  preparePhoto: vi.fn(async () => ({
    dataUrl: "data:image/jpeg;base64,AAAA",
    width: 800,
    height: 600,
    bytes: 60,
  })),
}));

const initial = useDiagnosis.getState();
const PHYSICAL = /(^|\s)(ml|mr|pl|pr|left|right|border-l|border-r|rounded-l|rounded-r|text-left|text-right)-/;

function reducedMotion(on: boolean) {
  vi.spyOn(window, "matchMedia").mockImplementation(
    (query: string) =>
      ({
        matches: on && query.includes("prefers-reduced-motion"),
        media: query,
        onchange: null,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
        addListener: () => undefined,
        removeListener: () => undefined,
        dispatchEvent: () => false,
      }) as MediaQueryList,
  );
}

/** /identify answers this for every photo; the number of calls is counted */
function identifyWith(answer: object) {
  const calls = { n: 0 };
  server.use(
    http.post("*/identify", () => {
      calls.n += 1;
      return HttpResponse.json(answer);
    }),
  );
  return calls;
}

beforeEach(() => {
  useDiagnosis.setState(initial, true);
  identifyWith(identifySure);
});
afterEach(() => {
  vi.restoreAllMocks();
  sessionStorage.clear();
});

describe("home page", () => {
  it("says what the farmer gains in the h1, with the main action in the header, the hero and the close", async () => {
    await renderApp("/");
    expect(
      screen.getByRole("heading", {
        level: 1,
        name: fr.landing.hero.title,
      }),
    ).toBeInTheDocument();
    const scan = screen.getAllByRole("link", { name: "Scanner une feuille" });
    expect(scan.length).toBeGreaterThanOrEqual(3);
    for (const a of scan) expect(a).toHaveAttribute("href", "/#scan");
    expect(document.title).toBe(fr.landing.meta.title);
  });

  it("every section has its heading, and the header links reach them", async () => {
    await renderApp("/");
    for (const [id, name] of [
      ["parcours", fr.landing.zoom.title],
      ["scan", fr.photo.title],
      ["fonctionnement", fr.landing.how.title],
      ["securite", fr.landing.safety.title],
      ["cultures", fr.landing.crops.title],
      ["terrain", fr.landing.field.title],
      ["offres", fr.landing.offers.title],
    ]) {
      const section = document.getElementById(id as string);
      expect(section, id).not.toBeNull();
      expect(within(section as HTMLElement).getByRole("heading", { level: 2, name })).toBeInTheDocument();
    }
    const nav = screen.getAllByRole("navigation", { name: "Sections de la page" })[0] as HTMLElement;
    for (const id of ["fonctionnement", "securite", "cultures", "offres"])
      expect(nav.querySelector(`a[href="/#${id}"]`), id).not.toBeNull();
  });

  it("the scan section is step 1 of the flow: a photo, then Continue goes to the crop", async () => {
    const router = await renderApp("/#scan");
    expect(screen.getByRole("heading", { level: 2, name: "Prenez une photo de la plante" })).toHaveFocus();
    expect(screen.getByRole("navigation", { name: "Étapes" })).toHaveTextContent("Étape 1 sur 4");
    const file = new File(["x"], "feuille.jpg", { type: "image/jpeg" });
    fireEvent.change(screen.getByTestId("gallery-input"), { target: { files: [file] } });
    expect(await screen.findByAltText("Votre photo")).toBeInTheDocument();
    // checked at once by /identify: the plant is recognised before going on
    expect(await screen.findByText("Plante reconnue : Tomate")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Continuer" }));
    await vi.waitFor(() => expect(router.state.location.pathname).toBe("/culture"));
  });

  it("a photo that is not a plant is refused at once, in red, with no way to go on but another photo", async () => {
    identifyWith(identifyNotPlant);
    await renderApp("/#scan");
    fireEvent.change(screen.getByTestId("gallery-input"), {
      target: { files: [new File(["x"], "capture.jpg", { type: "image/jpeg" })] },
    });
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Ce n'est pas une plante");
    expect(alert).toHaveTextContent(fr.crop.notPlant);
    expect(screen.queryByRole("button", { name: "Continuer" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reprendre une photo" })).toBeInTheDocument();
    expect(useDiagnosis.getState().identify?.photo_plante).toBe(false);
  });

  it("the server cannot check (no backend): the farmer can still go on, the crop step will check", async () => {
    server.use(http.post("*/identify", () => HttpResponse.json({ detail: "error" }, { status: 500 })));
    await renderApp("/#scan");
    fireEvent.change(screen.getByTestId("gallery-input"), {
      target: { files: [new File(["x"], "feuille.jpg", { type: "image/jpeg" })] },
    });
    expect(await screen.findByText(fr.landing.scan.ready)).toBeInTheDocument();
    await vi.waitFor(() => expect(screen.getByRole("button", { name: "Continuer" })).toBeEnabled());
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("a photo dropped on the scanner frame is taken too", async () => {
    await renderApp("/");
    const frame = screen
      .getByText("Prenez la feuille en photo, ou déposez une image ici.")
      .closest(".lp-scanner");
    const file = new File(["x"], "feuille.jpg", { type: "image/jpeg" });
    fireEvent.drop(frame as Element, { dataTransfer: { files: [file] } });
    expect(await screen.findByAltText("Votre photo")).toBeInTheDocument();
  });

  it("the zoom moment: three chapters in the HTML, scrubbed live, three still chapters under reduced motion", async () => {
    await renderApp("/");
    let section = document.getElementById("parcours") as HTMLElement;
    expect(section).not.toHaveAttribute("data-moment-still");
    expect(within(section).getAllByRole("heading", { level: 3 })).toHaveLength(3);
    // one scene with the hero: the h1 is in it, three photographs of one camera move, only the visible one exposed
    expect(within(section).getByRole("heading", { level: 1 })).toBeInTheDocument();
    expect(section.querySelectorAll("img")).toHaveLength(3);
    expect(within(section).getAllByRole("img")).toHaveLength(1);

    reducedMotion(true);
    await renderApp("/");
    section = document.querySelectorAll<HTMLElement>("#parcours")[1] as HTMLElement;
    expect(section).toHaveAttribute("data-moment-still", "reduced");
    expect(within(section).getAllByRole("img")).toHaveLength(3);
    expect(within(section).getByText(fr.landing.zoom.ch3)).toBeInTheDocument();
  });

  it("lists the 14 crops, a real answer of the API, and the offers without invented prices", async () => {
    await renderApp("/");
    const crops = document.getElementById("cultures") as HTMLElement;
    for (const c of CROPS) expect(within(crops).getByText(fr.landing.crops.names[c])).toBeInTheDocument();
    expect(screen.getByRole("img", { name: fr.landing.how.mock.label })).toHaveTextContent("Sûr");
    const offers = document.getElementById("offres") as HTMLElement;
    expect(within(offers).getByText("Gratuit")).toBeInTheDocument();
    expect(within(offers).getAllByText("Sur devis")).toHaveLength(2);
    expect(within(offers).queryByText(/(€|DT|TND|dinars?)/)).not.toBeInTheDocument();
    for (const name of ["Demander une démo", "Écrire à l'équipe"])
      expect(within(offers).getByRole("link", { name })).toHaveAttribute(
        "href",
        expect.stringMatching(/^mailto:contact@agria\.example\?subject=/),
      );
  });

  it("in Arabic: right to left, the Arabic texts, the main action translated", async () => {
    await renderApp("/", "ar");
    expect(document.documentElement.dir).toBe("rtl");
    expect(
      screen.getByRole("heading", { level: 1, name: "وفّر وقتك ومشوارك: شخّص نبتتك وقتما تشاء ومن حيث أنت" }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "افحص ورقة" }).length).toBeGreaterThanOrEqual(3);
  });

  it("the mobile menu opens full screen, says its state, and closes with Escape", async () => {
    await renderApp("/");
    const button = screen.getByRole("button", { name: "Ouvrir le menu" });
    expect(button).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(button);
    expect(screen.getByRole("button", { name: "Fermer le menu" })).toHaveAttribute("aria-expanded", "true");
    expect(document.getElementById("lp-menu")).not.toBeNull();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(document.getElementById("lp-menu")).toBeNull();
  });

  it("only logical classes (start / end), so the page turns in Arabic", async () => {
    await renderApp("/");
    const bad = Array.from(document.querySelectorAll<HTMLElement>("[class]"))
      .map((el) => el.getAttribute("class") ?? "")
      .filter((c) => PHYSICAL.test(c));
    expect(bad).toEqual([]);
  });
});

describe("photographs", () => {
  it("every photograph has its widths, a ratio and a full credit", () => {
    for (const p of Object.values(PHOTOS)) {
      expect(photoSrc(p)).toBe(`/img/${p.id}-${p.widths[p.widths.length - 1]}.webp`);
      expect(photoSrcSet(p).split(", ")).toHaveLength(p.widths.length);
      expect(p.credit.author).not.toBe("");
      expect(p.credit.licenceUrl).toMatch(/^https:\/\/creativecommons\.org\//);
      expect(p.credit.page).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
    }
  });

  it("coverPoint: where a point of a photograph lands in the box it covers", () => {
    // a 3:2 photograph in a 300x300 box: 450 wide, centred, 75 px cut on each side
    expect(coverPoint(300, 300, 1.5, [0.5, 0.5])).toEqual([150, 150]);
    expect(coverPoint(300, 300, 1.5, [0, 0])).toEqual([-75, 0]);
    // object-position at the point itself: the point lands at the same fraction of the box
    const [x, y] = coverPoint(390, 844, 1.5, [0.42, 0.51], [0.42, 0.51]);
    expect(x).toBeCloseTo(0.42 * 390);
    expect(y).toBeCloseTo(0.51 * 844);
  });
});
