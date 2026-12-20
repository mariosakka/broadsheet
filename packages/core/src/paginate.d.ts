import type { Edition } from "./index.js";
export type Transition = "turn" | "fade" | "fold" | "flip" | "slide" | "press";
export const transitions: readonly Transition[];
export const pagedCss: string;
/** One sheet per page, linked with #np-p1, #np-p2 ...; no JavaScript. Throws on a bad perPage or transition. */
export function renderPaged(edition: Edition, opts?: { perPage?: number; transition?: Transition; fonts?: boolean; realistic?: boolean }): string;
