import type { Edition } from "./index.js";
export function fromHtml(html: string, url?: string): Edition;
export function fromPdf(data: Uint8Array): Promise<Edition>;
