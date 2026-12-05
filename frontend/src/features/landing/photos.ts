/** The photographs of the home page (public/img, WebP in several widths) and their credits.
 *
 * They are free-licence stand-ins from Wikimedia Commons (CC0, CC BY, CC BY-SA), to be replaced by AgrIA's own
 * photographs of Tunisian farms. CC BY and CC BY-SA ask for the author, the licence and a link: the credits page
 * (/credits) lists them all, the footer links to it in one line. */
export interface Photo {
  id: string;
  /** widths available as public/img/<id>-<w>.webp */
  widths: number[];
  /** natural ratio, width / height */
  ratio: number;
  /** a point of interest, as fractions of the width and height (zoom origin, scan target) */
  focus: [number, number];
  credit: { title: string; author: string; licence: string; licenceUrl: string; page: string };
}

export const PHOTOS = {
  rangs: {
    id: "rangs",
    widths: [640, 1280, 1600],
    ratio: 1.5,
    focus: [0.8, 0.5],
    credit: {
      title: "Cherry tomato plantation, moshav Mivtahim",
      author: "ליזי שאנן (PikiWiki Israel)",
      licence: "CC BY 2.5",
      licenceUrl: "https://creativecommons.org/licenses/by/2.5/",
      page: "https://commons.wikimedia.org/wiki/File:101613_moshav_mivtahim_-_cherry_tomato_plantation_PikiWiki_Israel.jpg",
    },
  },
  serre: {
    id: "serre",
    widths: [640, 1280, 1920],
    ratio: 1.5,
    focus: [0.84, 0.7],
    credit: {
      title: "A group of lined tomatoes in a greenhouse",
      author: "Shixart1985",
      licence: "CC BY 2.0",
      licenceUrl: "https://creativecommons.org/licenses/by/2.0/",
      page: "https://commons.wikimedia.org/wiki/File:A_group_of_lined_tomatoes_in_a_greenhouse.jpg",
    },
  },
  feuille: {
    id: "feuille",
    widths: [640, 1280, 1920],
    ratio: 1920 / 1285,
    focus: [0.42, 0.51],
    credit: {
      title: "Late blight on tomato leaf",
      author: "Dwight Sipler",
      licence: "CC BY 2.0",
      licenceUrl: "https://creativecommons.org/licenses/by/2.0/",
      page: "https://commons.wikimedia.org/wiki/File:Late_blight_on_tomato_leaf_(7871756748).jpg",
    },
  },
  feuilleEnroulee: {
    id: "feuille-enroulee",
    widths: [640, 1280],
    ratio: 1.5,
    focus: [0.6, 0.55],
    credit: {
      title: "Tomato late blight leaf sporulating lesions",
      author: "Scot Nelson",
      licence: "CC0 1.0",
      licenceUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
      page: "https://commons.wikimedia.org/wiki/File:Tomato_late_blight_leaf_sporulating_lesions_1_(5816170621).jpg",
    },
  },
  olivier: {
    id: "olivier",
    widths: [640, 960],
    ratio: 1.5,
    focus: [0.5, 0.5],
    credit: {
      title: "Olea europaea (olive), olive tree with narrow grey-green leaves and a gnarled trunk",
      author: "Steffen Bauer (SaatPilot)",
      licence: "CC BY 4.0",
      licenceUrl: "https://creativecommons.org/licenses/by/4.0/",
      page: "https://commons.wikimedia.org/wiki/File:Olea_europaea_(olive),_olive_tree_with_narrow_grey-green_leaves_and_a_gnarled_trunk_(SaatPilot).jpg",
    },
  },
} satisfies Record<string, Photo>;

export type PhotoId = keyof typeof PHOTOS;

export function photoSrc(p: Photo, width = p.widths[p.widths.length - 1]): string {
  return `/img/${p.id}-${width}.webp`;
}

export function photoSrcSet(p: Photo): string {
  return p.widths.map((w) => `${photoSrc(p, w)} ${w}w`).join(", ");
}
