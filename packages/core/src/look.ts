// The look of a newspaper: paper shape, art style, wear and stains, plus motion (duration and easing).
// Pure and deterministic: every option is checked against a fixed list or range, and stains come from a
// seeded generator, so the same options always give the same bytes. Nothing user supplied reaches the
// output unchecked (colours must be #rrggbb), so these options cannot inject markup or CSS.

export const presets = ["classic", "broadsheet", "tabloid", "vintage", "modern", "archive"] as const;
export const shapes = ["broadsheet", "tabloid", "berliner", "a4"] as const;
export const arts = ["letterpress", "sepia", "newsprint", "modern", "halftone", "blueprint", "midnight", "riso"] as const;
export const wears = ["none", "light", "heavy"] as const;
export const textures = ["none", "grain", "fibre", "linen", "crumpled"] as const;
export const tears = ["none", "edge", "corner", "ripped"] as const;
export const stainColors = ["coffee", "tea", "wine", "ink"] as const;
export const easings = ["natural", "linear", "snappy", "soft"] as const;

export type Preset = (typeof presets)[number];
export type Shape = (typeof shapes)[number];
export type Art = (typeof arts)[number];
export type Wear = (typeof wears)[number];
export type Texture = (typeof textures)[number];
export type Tear = (typeof tears)[number];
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
  /** Surface of the paper: fine grain, newsprint fibres, linen weave or crumpled relief. */
  texture?: Texture;
  /** Damage: a ragged bottom edge, a torn-off corner, or "ripped" (ragged edge, a corner gone and a hole where a piece is missing). Needs a browser with :has() and CSS masks. */
  tear?: Tear;
  /** Seed for the tears (stains have their own). The same seed always tears the page the same way. Default "np". */
  seed?: string | number;
}

export interface Motion {
  /** Length of a page transition in milliseconds, 200 to 4000. Default 900. */
  duration?: number;
  /** The feel of the movement. Default "natural". */
  easing?: Easing;
}

type Resolved = { shape: Shape | { width: number; height: number }; art: Art; wear: Wear; stains: StainOptions | false; texture: Texture; tear: Tear };

const PRESET: Record<Preset, Resolved> = {
  classic: { shape: "broadsheet", art: "letterpress", wear: "none", stains: false, texture: "none", tear: "none" },
  broadsheet: { shape: "broadsheet", art: "letterpress", wear: "light", stains: false, texture: "none", tear: "none" },
  tabloid: { shape: "tabloid", art: "newsprint", wear: "light", stains: false, texture: "fibre", tear: "none" },
  vintage: { shape: "broadsheet", art: "sepia", wear: "heavy", stains: { count: 2 }, texture: "grain", tear: "none" },
  modern: { shape: "a4", art: "modern", wear: "none", stains: false, texture: "none", tear: "none" },
  archive: { shape: "broadsheet", art: "sepia", wear: "heavy", stains: { count: 3 }, texture: "fibre", tear: "ripped" },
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
  blueprint: "--np-paper:#1c4e8f;--np-ink:#eaf3ff;--np-muted:#a8c5ea;--np-rule:#cfe3ff;--np-img-filter:grayscale(1) contrast(.85) brightness(1.2)",
  midnight: "--np-paper:#16181d;--np-ink:#e8e4d9;--np-muted:#9c988d;--np-rule:#4b4b52;--np-img-filter:brightness(.85) contrast(1.1)",
  riso: "--np-paper:#f4efe3;--np-ink:#1e3a8a;--np-muted:#5b6aa3;--np-rule:#1e3a8a;--np-img-filter:grayscale(1) sepia(1) hue-rotate(185deg) saturate(3)",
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


const r1 = (n: number): number => Math.round(n * 10) / 10;

/**
 * One stain, drawn like a real spill: an irregular outline (smooth closed curve through jittered radii),
 * a pale wash inside, a faint ring, a darker arc where the liquid pooled and dried (always on one side),
 * and a few splatter drops. A turbulence filter roughens the edge and mottles the density so no part is flat.
 */
function stainShapes(rand: () => number, id: string): string {
  const n = 12;
  const pts = Array.from({ length: n }, (_, k) => {
    const a = (k / n) * Math.PI * 2, r = 54 + rand() * 24;
    return [r * Math.cos(a), r * Math.sin(a)];
  });
  let d = `M${r1(pts[0][0])} ${r1(pts[0][1])}`;
  for (let k = 0; k < n; k++) {
    const p0 = pts[(k + n - 1) % n], p1 = pts[k], p2 = pts[(k + 1) % n], p3 = pts[(k + 2) % n];
    d += `C${r1(p1[0] + (p2[0] - p0[0]) / 6)} ${r1(p1[1] + (p2[1] - p0[1]) / 6)} ${r1(p2[0] - (p3[0] - p1[0]) / 6)} ${r1(p2[1] - (p3[1] - p1[1]) / 6)} ${r1(p2[0])} ${r1(p2[1])}`;
  }
  d += "Z";
  const arc = 38 + Math.round(rand() * 34), start = Math.round(rand() * 100); // darker pooled edge, as % of the outline
  const drops = Array.from({ length: 2 + Math.floor(rand() * 3) }, () => {
    const a = rand() * Math.PI * 2, dist = 80 + rand() * 12;
    return `<circle cx="${r1(dist * Math.cos(a))}" cy="${r1(dist * Math.sin(a))}" r="${r1(1.5 + rand() * 3.5)}" style="fill:rgb(var(--np-stain) / ${r1(0.25 + rand() * 0.25)})"/>`;
  }).join("");
  const seedA = 1 + Math.floor(rand() * 90), seedB = 1 + Math.floor(rand() * 90);
  return `<defs><filter id="${id}" x="-25%" y="-25%" width="150%" height="150%"><feTurbulence type="fractalNoise" baseFrequency="${r1(0.02 + rand() * 0.03) || 0.03}" numOctaves="3" seed="${seedA}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="${12 + Math.floor(rand() * 10)}" xChannelSelector="R" yChannelSelector="G" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".07" numOctaves="2" seed="${seedB}" result="m"/><feColorMatrix in="m" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1.5 -.1" result="ma"/><feComposite in="d" in2="ma" operator="in"/></filter></defs>`
    + `<g filter="url(#${id})"><path d="${d}" style="fill:rgb(var(--np-stain) / .13)"/><path d="${d}" fill="none" style="stroke:rgb(var(--np-stain) / .2);stroke-width:5"/>`
    + `<path d="${d}" fill="none" pathLength="100" stroke-dasharray="${arc} ${100 - arc}" stroke-dashoffset="${-start}" stroke-linecap="round" style="stroke:rgb(var(--np-stain) / .6);stroke-width:${r1(5 + rand() * 4)}"/>${drops}</g>`;
}

type Pt = [number, number];

/** The outline of a torn page in a 0..100 box (clockwise from the top left), plus an optional hole where a piece is missing. */
function tearOutline(kind: Exclude<Tear, "none">, rand: () => number): { outer: Pt[]; hole?: Pt[] } {
  const C: Pt[] = [[0, 0], [100, 0], [100, 100], [0, 100]];
  const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const ragged = kind === "edge" || kind === "ripped";
  const corner = kind === "corner" || kind === "ripped" ? Math.floor(rand() * 4) : -1;
  const cut = corner < 0 ? undefined : { a: lerp(C[corner], C[(corner + 3) % 4], 0.07 + rand() * 0.1), b: lerp(C[corner], C[(corner + 1) % 4], 0.07 + rand() * 0.1) };
  const outer: Pt[] = [];
  for (let k = 0; k < 4; k++) {
    const from = k === corner && cut ? cut.b : C[k];
    const to = (k + 1) % 4 === corner && cut ? cut.a : C[(k + 1) % 4];
    outer.push(from);
    if (ragged && k >= 2) { // bottom (k=2) and left (k=3) edges are the torn ones
      const depth = k === 2 ? 2.6 : 1.2, steps = Math.round(18 + rand() * 6);
      const inward: Pt = k === 2 ? [0, -1] : [1, 0];
      for (let i = 1; i < steps; i++) { const p = lerp(from, to, i / steps); outer.push([p[0] + inward[0] * rand() * depth, p[1] + inward[1] * rand() * depth]); }
    }
    if ((k + 1) % 4 === corner && cut) {
      outer.push(cut.a);
      for (let i = 1; i < 6; i++) { // jagged diagonal where the corner was ripped away
        const p = lerp(cut.a, cut.b, i / 6), n: Pt = [cut.b[1] - cut.a[1], cut.a[0] - cut.b[0]], len = Math.hypot(n[0], n[1]) || 1;
        const j = (rand() - 0.5) * 3;
        outer.push([p[0] + (n[0] / len) * j, p[1] + (n[1] / len) * j]);
      }
    }
  }
  if (kind !== "ripped") return { outer };
  const cx = 14 + rand() * 70, cy = 16 + rand() * 62, rx = 3.5 + rand() * 4, ry = 4 + rand() * 4, n = 9 + Math.floor(rand() * 3);
  const hole: Pt[] = Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, r = 0.65 + rand() * 0.45; return [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r] as Pt; });
  return { outer, hole };
}

const pathOf = (pts: Pt[]): string => `M${pts.map(([x, y]) => `${r1(x)} ${r1(y)}`).join("L")}Z`;

/** The overlay parts for one torn page: a pale paper-fibre rim along the tear, and the mask that removes what is torn away. */
function tearLayers(kind: Exclude<Tear, "none">, rand: () => number, id: string): { rim: string; style: string } {
  const { outer, hole } = tearOutline(kind, rand);
  const d = pathOf(outer) + (hole ? pathOf(hole) : "");
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'><path fill-rule='evenodd' d='${d}'/></svg>`;
  const mask = `url("data:image/svg+xml,${encodeURIComponent(svg)}") 0 0/100% 100% no-repeat`;
  const sel = `.np-paper:has(>.np-wear[data-tear="${id}"]),.np-sheet:has(>.np-wear[data-tear="${id}"])`;
  return {
    rim: `<svg class="np-rim" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="${d}"/></svg>`,
    style: `<style>@media screen{${sel}{-webkit-mask:${mask};mask:${mask}}}</style>`,
  };
}

const hash36 = (s: string): string => { let h = 5381; for (let i = 0; i < s.length; i++) h = (Math.imul(h, 33) ^ s.charCodeAt(i)) >>> 0; return h.toString(36); };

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
  const texture = oneOf("texture", textures, look.texture ?? base.texture);
  const tear = oneOf("tear", tears, look.tear ?? base.tear);
  if (typeof look.seed === "number" && !Number.isFinite(look.seed)) throw new Error("seed must be a string or a finite number");
  const tearSeed = String(look.seed ?? "np");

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
    if (wear === "none" && !count && texture === "none" && tear === "none") return "";
    const rand = rng(`${seed}:${page}`);
    const spots = Array.from({ length: count }, (_, i) => {
      const left = 4 + Math.round(rand() * 760) / 10; // % of the page
      const top = 6 + Math.round(rand() * 760) / 10;
      const size = 4.5 + Math.round(rand() * 75) / 10; // rem
      const angle = Math.round(rand() * 360);
      const squash = 0.72 + Math.round(rand() * 28) / 100; // some stains are oval
      const o = 0.65 + Math.round(rand() * 35) / 100;
      return `<svg class="np-stain" viewBox="-100 -100 200 200" style="left:${left}%;top:${top}%;width:${size}rem;--np-a:${angle}deg;--np-sq:${squash};--np-o:${o}">${stainShapes(rand, `np-f${page}-${i}`)}</svg>`;
    }).join("");
    const tex = texture === "none" ? "" : `<b class="np-tex" data-t="${texture}"></b>`;
    let torn = "", tearStyle = "", tearAttr = "";
    if (tear !== "none") {
      const id = hash36(`${tearSeed}:${tear}:${page}`);
      const t = tearLayers(tear, rng(`${tearSeed}:${page}:tear`), id);
      torn = t.rim; tearStyle = t.style; tearAttr = ` data-tear="${id}"`;
    }
    return `<div class="np-wear" data-level="${wear}"${tearAttr} style="--np-stain:${rgb || STAIN_RGB.coffee}" aria-hidden="true">${tex}${spots}${torn}</div>${tearStyle}`;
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
