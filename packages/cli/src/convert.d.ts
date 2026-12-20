import type { Edition } from "@mariosakka/newsprinter-core";
export function fromHtml(html: string, url?: string): Edition;
export function fromPdf(data: Uint8Array): Promise<Edition>;
