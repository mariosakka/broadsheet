// The look of a newspaper: paper shape, art style, wear and stains, plus motion (duration and easing).
// Pure and deterministic: every option is checked against a fixed list or range, and stains come from a
// seeded generator, so the same options always give the same bytes. Nothing user supplied reaches the
// output unchecked (colours must be #rrggbb), so these options cannot inject markup or CSS.

export const presets = ["classic", "broadsheet", "tabloid", "vintage", "modern"] as const;
export const shapes = ["broadsheet", "tabloid", "berliner", "a4"] as const;
export const arts = ["letterpress", "sepia", "newsprint", "modern", "halftone"] as const;
export const wears = ["none", "light", "heavy"] as const;
export const stainColors = ["coffee", "tea", "wine", "ink"] as const;
export const easings = ["natural", "linear", "snappy", "soft"] as const;

export type Preset = (typeof presets)[number];
export type Shape = (typeof shapes)[number];
export type Art = (typeof arts)[number];
export type Wear = (typeof wears)[number];
export type StainColor = (typeof stainColors)[number];
export type Easing = (typeof easings)[number];

export interface StainOptions {
  /** How many stains per page, 1 to 8. Default 1. */
  count?: number;
  /** Any string or number; the same seed always puts the stains in the same places. Default "np". */
  seed?: string | number;
  /** A named colour or #rrggbb. Default "coffee". */
  color?: StainColor | `#${string}`;
}

export interface Look {
  /** Starting point for everything below; the other fields override it. Default "classic" (the original look). */
  preset?: Preset;
  /** Paper size and proportions: a name, or { width, height } in millimetres (100 to 1000). Sets the page width, columns and print size. */
  shape?: Shape | { width: number; height: number };
  /** Ink and paper: colours, headline face and how pictures are printed. */
  art?: Art;
  /** Ageing of the paper: yellowing at the edges and fold creases. */
  wear?: Wear;
  /** Coffee-style stains: true (one), a count, or options. Seeded, so deterministic. */
  stains?: boolean | number | StainOptions;
}

export interface Motion {
  /** Length of a page transition in milliseconds, 200 to 4000. Default 900. */
  duration?: number;
  /** The feel of the movement. Default "natural". */
  easing?: Easing;
}

type Resolved = { shape: Shape | { width: number; height: number }; art: Art; wear: Wear; stains: StainOptions | false };

const PRESET: Record<Preset, Resolved> = {
  classic: { shape: "broadsheet", art: "letterpress", wear: "none", stains: false },
  broadsheet: { shape: "broadsheet", art: "letterpress", wear: "light", stains: false },
  tabloid: { shape: "tabloid", art: "newsprint", wear: "light", stains: false },
  vintage: { shape: "broadsheet", art: "sepia", wear: "heavy", stains: { count: 2 } },
  modern: { shape: "a4", art: "modern", wear: "none", stains: false },
};

// Page size in millimetres (also the print size), reading width in rem and body columns.
const SHAPE: Record<Shape, { w: number; h: number; measure: number; cols: number }> = {
  broadsheet: { w: 381, h: 578, measure: 72, cols: 3 },
  tabloid: { w: 280, h: 430, measure: 52, cols: 2 },
  berliner: { w: 315, h: 470, measure: 62, cols: 3 },
  a4: { w: 210, h: 297, measure: 46, cols: 2 },
};

const ART: Record<Art, string> = {
  letterpress: "",
  sepia: "--np-paper:#efe3c8;--np-ink:#3b2a1a;--np-muted:#6b5a45;--np-rule:#3b2a1a;--np-img-filter:sepia(.95) contrast(1.05)",
  newsprint: "--np-paper:#e4e2dc;--np-ink:#222;--np-muted:#55534e;--np-rule:#222;--np-img-filter:grayscale(1) contrast(1.15)",
  modern: "--np-paper:#fff;--np-ink:#111;--np-muted:#666;--np-rule:#cfcfcf;--np-display:var(--np-sans);--np-masthead-size:clamp(2rem,6vw,3.25rem);--np-img-filter:none",
  halftone: "--np-img-filter:grayscale(1) contrast(1.8)",
};

const STAIN_RGB: Record<StainColor, string> = { coffee: "120 78 40", tea: "150 102 52", wine: "110 24 44", ink: "24 34 78" };

// Motion: [ease-in, ease-out] pairs. "natural" is the stylesheet default, so it adds nothing.
const EASE: Record<Exclude<Easing, "natural">, [string, string]> = {
  linear: ["linear", "linear"],
  snappy: ["cubic-bezier(.6,0,.8,.3)", "cubic-bezier(.1,.9,.2,1)"],
  soft: ["cubic-bezier(.4,0,.6,1)", "cubic-bezier(.4,0,.6,1)"],
};

const oneOf = <T extends string>(name: string, list: readonly T[], v: unknown): T => {
  if (!list.includes(v as T)) throw new Error(`${name} must be one of: ${list.join(", ")}`);
  return v as T;
};

// mulberry32 over a 32-bit hash of the seed: tiny, and identical on every platform.
function rng(seed: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function stainRgb(color: unknown): string {
  if (color === undefined) return STAIN_RGB.coffee;
  if (typeof color === "string" && /^#[0-9a-fA-F]{6}$/.test(color)) return [1, 3, 5].map((i) => parseInt((color as string).slice(i, i + 2), 16)).join(" ");
  return STAIN_RGB[oneOf("stains.color", stainColors, color)];
}

function stainOptions(v: Look["stains"]): StainOptions | false {
  if (v === undefined || v === false) return false;
  if (v === true) return {};
  if (typeof v === "number") return { count: v };
  return v;
}

export interface ResolvedLook {
  /** Attributes for <body>: data-np-* markers and the CSS variables that carry the look. */
  bodyAttrs: string;
  /** Extra CSS appended after the stylesheet (the print page size). */
  pageCss: string;
  /** The wear and stains layer for page n (0-based), to be the first child of a page. */
  overlay(page: number): string;
}

export function resolveLook(look: Look | undefined): ResolvedLook {
  if (!look) return { bodyAttrs: "", pageCss: "", overlay: () => "" };
  const base = PRESET[oneOf("preset", presets, look.preset ?? "classic")];
  const shapeIn = look.shape ?? base.shape;
  let shape: { w: number; h: number; measure: number; cols: number };
  if (typeof shapeIn === "string") shape = SHAPE[oneOf("shape", shapes, shapeIn)];
  else {
    const { width: w, height: h } = shapeIn ?? ({} as { width: number; height: number });
    for (const n of [w, h]) if (!Number.isFinite(n) || n < 100 || n > 1000) throw new Error("shape width and height must be between 100 and 1000 millimetres");
    shape = { w, h, measure: Math.round(w * 0.19), cols: w >= 300 ? 3 : 2 };
  }
  const art = oneOf("art", arts, look.art ?? base.art);
  const wear = oneOf("wear", wears, look.wear ?? base.wear);
  const stains = look.stains === undefined ? base.stains : stainOptions(look.stains);

  const vars = [`--np-measure:${shape.measure}rem`, `--np-cols:${shape.cols}`, `--np-aspect:${shape.w} / ${shape.h}`];
  if (ART[art]) vars.push(ART[art]);
  const bodyAttrs = ` data-np-art="${art}" data-np-wear="${wear}" data-np-shaped style="${vars.join(";")}"`;
  const pageCss = `@media print{@page{size:${shape.w}mm ${shape.h}mm}}`;

  let count = 0, rgb = "", seed = "";
  if (stains) {
    count = stains.count ?? 1;
    if (!Number.isInteger(count) || count < 1 || count > 8) throw new Error("stains.count must be an integer from 1 to 8");
    rgb = stainRgb(stains.color);
    if (typeof stains.seed === "number" && !Number.isFinite(stains.seed)) throw new Error("stains.seed must be a string or a finite number");
    seed = String(stains.seed ?? "np");
  }
  const overlay = (page: number): string => {
    if (wear === "none" && !count) return "";
    const rand = rng(`${seed}:${page}`);
    const spots = Array.from({ length: count }, () => {
      const size = 4 + Math.round(rand() * 50) / 10; // rem
      const left = 4 + Math.round(rand() * 760) / 10; // % of the page
      const top = 6 + Math.round(rand() * 760) / 10;
      const angle = Math.round(rand() * 360);
      const squash = 0.86 + Math.round(rand() * 10) / 100;
      const o = 0.7 + Math.round(rand() * 30) / 100;
      return `<i class="np-stain" style="left:${left}%;top:${top}%;width:${size}rem;--np-a:${angle}deg;--np-sq:${squash};--np-o:${o}"></i>`;
    }).join("");
    return `<div class="np-wear" data-level="${wear}" style="--np-stain:${rgb || STAIN_RGB.coffee}" aria-hidden="true">${spots}</div>`;
  };
  return { bodyAttrs, pageCss, overlay };
}

/** Inline style for the paged container: --np-t (duration) and the easing pair. Empty when nothing is customised. */
export function motionStyle(motion: Motion | undefined): string {
  if (!motion) return "";
  const out: string[] = [];
  if (motion.duration !== undefined) {
    if (!Number.isFinite(motion.duration) || motion.duration < 200 || motion.duration > 4000) throw new Error("duration must be between 200 and 4000 milliseconds");
    out.push(`--np-t:${Math.round(motion.duration)}ms`);
  }
  const easing = oneOf("easing", easings, motion.easing ?? "natural");
  if (easing !== "natural") out.push(`--np-ease-in:${EASE[easing][0]}`, `--np-ease-out:${EASE[easing][1]}`);
  return out.length ? ` style="${out.join(";")}"` : "";
}
