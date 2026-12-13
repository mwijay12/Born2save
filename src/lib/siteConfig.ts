import { useSyncExternalStore } from "react";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type ImageKey =
  | "hero"
  | "pillA"
  | "pillB"
  | "pillC"
  | "aboutMain"
  | "aboutSmall"
  | "care"
  | "education"
  | "health"
  | "belief"
  | "social"
  | "favicon";

export type SiteImage = {
  src: string;
  alt: string;
  /** CSS object-position, e.g. "50% 30%". */
  position?: string;
  updatedAt?: string;
};

export type GalleryItem = {
  id: string;
  src: string;
  alt: string;
  title: string;
  caption: string;
  position?: string;
};

export type Org = {
  name: string;
  shortName: string;
  tagline: string;
  phone: string;
  email: string;
  location: string;
  registration: string;
  website: string;
  bankName: string;
  bankAccount: string;
  currency: "TZS" | "USD" | "EUR" | "GBP";
};

export type Integrations = {
  emailEndpoint: string;
  adminToken: string;
  firebase: {
    apiKey: string;
    authDomain: string;
    projectId: string;
  };
};

export type SiteConfig = {
  version: 2;
  images: Partial<Record<ImageKey, SiteImage>>;
  gallery: GalleryItem[];
  org: Org;
  integrations: Integrations;
  updatedAt: string;
};

/* ------------------------------------------------------------------ */
/* Defaults. Foundation photography and illustrative Pexels photos. */
/* ------------------------------------------------------------------ */

export const px = (id: number, w: number, h: number) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=${w}&h=${h}`;

export const DEFAULT_FAVICON = "/favicon.png";

export const IMAGE_SLOTS: {
  key: ImageKey;
  label: string;
  group: string;
  hint: string;
  aspect: string;
  defaultSrc: string;
  defaultAlt: string;
  defaultPosition?: string;
  wide?: boolean;
}[] = [
  {
    key: "hero",
    label: "Hero photograph",
    group: "Hero",
    hint: "Full screen behind the WebGL lens. Keep faces in the right two thirds; the headline sits left.",
    aspect: "3 / 2",
    defaultSrc: px(9823013, 2200, 1500),
    defaultAlt: "Smiling children crowd a doorway, holding up cups and snacks they have just been given.",
    defaultPosition: "62% 50%",
    wide: true,
  },
  {
    key: "pillA",
    label: "Statement pill 1",
    group: "Statement",
    hint: "Tiny pill inside the opening line.",
    aspect: "5 / 3",
    defaultSrc: "/images/ulf-community.webp",
    defaultAlt: "A smiling man in red holding a child among a group of children.",
  },
  {
    key: "pillB",
    label: "Statement pill 2",
    group: "Statement",
    hint: "Tiny pill inside the opening line.",
    aspect: "5 / 3",
    defaultSrc: px(39597454, 500, 300),
    defaultAlt: "A smiling child outdoors, trees behind.",
  },
  {
    key: "pillC",
    label: "Statement pill 3",
    group: "Statement",
    hint: "Tiny pill inside the opening line.",
    aspect: "5 / 3",
    defaultSrc: px(33959049, 500, 300),
    defaultAlt: "Children laughing together on a sunny day.",
  },
  {
    key: "aboutMain",
    label: "Vision portrait",
    group: "About",
    hint: "Arch shape on the right of Vision and Mission. A vertical crop works best.",
    aspect: "4 / 5",
    defaultSrc: px(9823017, 900, 1200),
    defaultAlt: "A young girl in a turquoise top smiles warmly at the camera.",
    defaultPosition: "50% 30%",
  },
  {
    key: "aboutSmall",
    label: "About circle",
    group: "About",
    hint: "Small overlapping circle. The middle of the frame is shown.",
    aspect: "1 / 1",
    defaultSrc: px(27638656, 700, 700),
    defaultAlt: "Volunteers and children standing together outdoors.",
    defaultPosition: "55% 40%",
  },
  {
    key: "care",
    label: "Community care",
    group: "Our work",
    hint: "Inside the first stacking panel.",
    aspect: "1 / 1",
    defaultSrc: px(28100858, 1200, 1300),
    defaultAlt: "A crowd of smiling children and adults standing together.",
    defaultPosition: "55% 30%",
  },
  {
    key: "education",
    label: "Education",
    group: "Our work",
    hint: "Inside the second stacking panel.",
    aspect: "1 / 1",
    defaultSrc: px(39523812, 1200, 1300),
    defaultAlt: "Pupils in a brick classroom holding up their hands and school supplies.",
    defaultPosition: "50% 40%",
  },
  {
    key: "health",
    label: "Health and empowerment",
    group: "Our work",
    hint: "Inside the third stacking panel.",
    aspect: "1 / 1",
    defaultSrc: px(9090750, 1200, 1300),
    defaultAlt: "Children reaching for snacks handed out at a community event.",
    defaultPosition: "50% 35%",
  },
  {
    key: "belief",
    label: "Belief background",
    group: "Belief",
    hint: "Full width behind the promise. Keep it quiet; a navy overlay sits on top.",
    aspect: "16 / 9",
    defaultSrc: px(19800837, 2200, 1400),
    defaultAlt: "Children and volunteers sharing a meal together on a mat.",
    wide: true,
  },
  {
    key: "favicon",
    label: "Favicon",
    group: "Brand and sharing",
    hint: "Square, shown at 16–32px. PNG or SVG. Keep it bold.",
    aspect: "1 / 1",
    defaultSrc: DEFAULT_FAVICON,
    defaultAlt: "Unconditional Love Foundation mark",
  },
  {
    key: "social",
    label: "Social share card",
    group: "Brand and sharing",
    hint: "Local preview only. Replace public/images/born2savelife.jpg (1200 × 630) and redeploy to change link previews.",
    aspect: "1200 / 630",
    defaultSrc: "/images/born2savelife.jpg",
    defaultAlt: "Unconditional Love Foundation badge and motto: Love without conditions. Born2SaveLife Tanzania.",
    wide: true,
  },
];

export const DEFAULT_GALLERY: GalleryItem[] = [
  {
    id: "ulf-community",
    src: "/images/ulf-community-slide.webp",
    alt: "Children and a smiling man in red sitting together on outdoor steps.",
    title: "Our community",
    caption: "Unconditional Love Foundation · Tanzania",
  },
  {
    id: "moments-1",
    src: px(28100858, 2000, 1300),
    alt: "A crowd of smiling children and adults gathered outdoors.",
    title: "Together",
    caption: "Nobody faces hard times alone.",
  },
  {
    id: "moments-2",
    src: px(39523812, 2000, 1300),
    alt: "Pupils in a brick classroom raise their hands and school supplies.",
    title: "Learning",
    caption: "Hands up in class.",
  },
  {
    id: "moments-3",
    src: px(15538205, 2000, 1300),
    alt: "A group of boys laughing together on a sunny village road.",
    title: "Friendship",
    caption: "Childhood, as it should be.",
  },
  {
    id: "moments-4",
    src: px(27638656, 2000, 1300),
    alt: "Volunteers stand with children in front of a village home.",
    title: "Side by side",
    caption: "Volunteers and families, side by side.",
  },
  {
    id: "moments-5",
    src: px(9090750, 2000, 1300),
    alt: "Children reach for snacks handed out by a volunteer.",
    title: "Joy",
    caption: "Snack time on a community day.",
  },
];

export const DEFAULT_CONFIG: SiteConfig = {
  version: 2,
  images: {},
  gallery: DEFAULT_GALLERY,
  org: {
    name: "Unconditional Love Foundation",
    shortName: "ULF",
    tagline: "Born2SaveLife",
    phone: "0747 629 654",
    email: "",
    location: "Tanzania",
    registration: "",
    website: "",
    bankName: "",
    bankAccount: "",
    currency: "TZS",
  },
  integrations: {
    emailEndpoint: "",
    adminToken: "",
    firebase: { apiKey: "", authDomain: "", projectId: "" },
  },
  updatedAt: new Date(0).toISOString(),
};

/* ------------------------------------------------------------------ */
/* Store: localStorage now, a Firebase document later. Everything the */
/* site renders reads from here, so swapping the storage is one file.  */
/* ------------------------------------------------------------------ */

const KEY = "ulf.site.v2";
const listeners = new Set<() => void>();
let cached: SiteConfig = load();

function merge(raw: unknown): SiteConfig {
  const base: SiteConfig = { ...DEFAULT_CONFIG, gallery: DEFAULT_GALLERY.map((g) => ({ ...g })) };
  if (!raw || typeof raw !== "object") return base;
  const r = raw as Partial<SiteConfig>;
  return {
    ...base,
    ...r,
    version: 2,
    images: { ...(r.images ?? {}) },
    gallery: Array.isArray(r.gallery) && r.gallery.length ? r.gallery.map((g) => ({ ...g })) : base.gallery,
    org: { ...base.org, ...(r.org ?? {}) },
    integrations: {
      ...base.integrations,
      ...(r.integrations ?? {}),
      firebase: { ...base.integrations.firebase, ...(r.integrations?.firebase ?? {}) },
    },
  };
}

function load(): SiteConfig {
  if (typeof window === "undefined") return DEFAULT_CONFIG;
  try {
    return merge(JSON.parse(window.localStorage.getItem(KEY) ?? "null"));
  } catch {
    return merge(null);
  }
}

function persist(next: SiteConfig) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
    return { ok: true as const };
  } catch {
    return {
      ok: false as const,
      error:
        "This browser's storage is full. Use image URLs instead of uploads, or remove a few large photos, then save again.",
    };
  }
}

function commit(next: SiteConfig) {
  cached = next;
  listeners.forEach((l) => l());
}

export const siteStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  snapshot() {
    return cached;
  },
  save(next: SiteConfig) {
    const withStamp = { ...next, updatedAt: new Date().toISOString() };
    commit(withStamp);
    return persist(withStamp);
  },
  resetAll() {
    commit(merge(null));
    try {
      window.localStorage.removeItem(KEY);
    } catch {
      /* nothing to do */
    }
  },
};

export function useSiteConfig(): SiteConfig {
  return useSyncExternalStore(siteStore.subscribe, siteStore.snapshot, () => DEFAULT_CONFIG);
}

/** The image to render for a slot, falling back to the default. */
export function imageOf(config: SiteConfig, key: ImageKey): SiteImage {
  const slot = IMAGE_SLOTS.find((s) => s.key === key)!;
  const custom = config.images[key];
  return {
    src: custom?.src || slot.defaultSrc,
    alt: custom?.alt || slot.defaultAlt,
    position: custom?.position || slot.defaultPosition,
  };
}

export function setImage(key: ImageKey, patch: Partial<SiteImage> | null) {
  const config = siteStore.snapshot();
  const images = { ...config.images };
  if (patch === null) delete images[key];
  else
    images[key] = {
      src: images[key]?.src ?? IMAGE_SLOTS.find((s) => s.key === key)!.defaultSrc,
      alt: images[key]?.alt ?? IMAGE_SLOTS.find((s) => s.key === key)!.defaultAlt,
      position: images[key]?.position,
      ...patch,
      updatedAt: new Date().toISOString(),
    };
  return siteStore.save({ ...config, images });
}

export function updateOrg(patch: Partial<Org>) {
  const config = siteStore.snapshot();
  return siteStore.save({ ...config, org: { ...config.org, ...patch } });
}

export function updateIntegrations(patch: Partial<Integrations>) {
  const config = siteStore.snapshot();
  const { firebase, ...rest } = patch;
  return siteStore.save({
    ...config,
    integrations: { ...config.integrations, ...rest, firebase: { ...config.integrations.firebase, ...(firebase ?? {}) } },
  });
}

export function updateGallery(item: GalleryItem) {
  const config = siteStore.snapshot();
  return siteStore.save({ ...config, gallery: config.gallery.map((g) => (g.id === item.id ? item : g)) });
}

export function addGalleryItem() {
  const config = siteStore.snapshot();
  const id = `moments-${Date.now()}`;
  return siteStore.save({
    ...config,
    gallery: [...config.gallery, { id, src: "", alt: "", title: "New moment", caption: "" }],
  });
}

export function removeGalleryItem(id: string) {
  const config = siteStore.snapshot();
  return siteStore.save({ ...config, gallery: config.gallery.filter((g) => g.id !== id) });
}

export function exportConfig() {
  return JSON.stringify(siteStore.snapshot(), null, 2);
}

export function importConfig(text: string) {
  try {
    const parsed = merge(JSON.parse(text));
    return siteStore.save(parsed);
  } catch {
    return { ok: false as const, error: "That file is not valid site JSON." };
  }
}

export function storageBytes() {
  try {
    return new Blob([window.localStorage.getItem(KEY) ?? ""]).size;
  } catch {
    return 0;
  }
}

/* ------------------------------------------------------------------ */
/* Helpers driven by organisation settings                            */
/* ------------------------------------------------------------------ */

export const digits = (phone: string) => phone.replace(/[^\d]/g, "");

export const whatsapp = (phone: string, text: string) =>
  `https://wa.me/${digits(phone).replace(/^0/, "255")}?text=${encodeURIComponent(text)}`;

export const money = (amount: number, currency: string) => {
  try {
    return new Intl.NumberFormat("en-TZ", { style: "currency", currency, maximumFractionDigits: 0 }).format(amount);
  } catch {
    return `${currency} ${amount.toLocaleString()}`;
  }
};

/* ------------------------------------------------------------------ */
/* Image intake: resize and compress in the browser before storing.    */
/* ------------------------------------------------------------------ */

export async function fileToDataUrl(file: File, maxWidth = 1800, quality = 0.82): Promise<string> {
  const original = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("That file could not be read."));
    reader.readAsDataURL(file);
  });

  if (file.type === "image/svg+xml") return original;

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error("That image could not be decoded."));
    el.src = original;
  });

  const scale = Math.min(1, maxWidth / img.naturalWidth);
  const w = Math.round(img.naturalWidth * scale);
  const h = Math.round(img.naturalHeight * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return original;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, w, h);
  const type = file.type === "image/png" ? "image/png" : "image/jpeg";
  return canvas.toDataURL(type, quality);
}
