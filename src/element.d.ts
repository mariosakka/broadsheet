import type { Edition } from "./index.js";
/** Registers the element (no-op without customElements or if already defined). Also runs on import. */
export function defineNewsprinter(tag?: string): void;
/** The `src` attribute (JSON edition URL) is observed; it is not a property. */
export class NpEdition extends HTMLElement { edition: Edition | null | undefined }
declare global { interface HTMLElementTagNameMap { "np-edition": NpEdition } }
