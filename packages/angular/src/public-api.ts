import { Component, inject, Input } from "@angular/core";
import { DomSanitizer, type SafeHtml } from "@angular/platform-browser";
import { blocks, resolveLook, type Look } from "@mariosakka/newsprinter-core";

const { article, masthead, sidebar } = blocks;

// Blocks are already-escaped HTML strings from core, so trusting them matches render().
function useHtml() {
  const s = inject(DomSanitizer);
  return (html: string): SafeHtml => s.bypassSecurityTrustHtml(html);
}

@Component({ selector: "np-masthead", standalone: true, template: `<div [innerHTML]="html"></div>` })
export class NpMasthead {
  private trust = useHtml();
  html: SafeHtml = "";
  @Input({ required: true }) set masthead(m: any) { this.html = this.trust(masthead(m)); }
}

@Component({ selector: "np-article", standalone: true, template: `<div [innerHTML]="html"></div>` })
export class NpArticle {
  private trust = useHtml();
  html: SafeHtml = "";
  private a: any;
  private isLead = false;
  @Input({ required: true }) set article(a: any) { this.a = a; this.update(); }
  @Input() set lead(v: boolean) { this.isLead = v; this.update(); }
  private update() { if (this.a) this.html = this.trust(article(this.a, { lead: this.isLead })); }
}

@Component({ selector: "np-sidebar", standalone: true, template: `<div [innerHTML]="html"></div>` })
export class NpSidebar {
  private trust = useHtml();
  html: SafeHtml = "";
  @Input({ required: true }) set sidebar(s: any) { this.html = this.trust(sidebar(s)); }
}

@Component({
  selector: "np-newsprinter",
  standalone: true,
  template: `<div class="np-page" [attr.data-np-art]="art" [attr.data-np-wear]="wear" [attr.data-np-shaped]="shaped" [attr.style]="style"><div class="np-paper" [innerHTML]="html"></div></div>`,
})
export class Newsprinter {
  private trust = useHtml();
  html: SafeHtml = "";
  art: string | null = null;
  wear: string | null = null;
  shaped: string | null = null;
  style: string | null = null;
  private e: any;
  private overlay = "";
  @Input() set look(l: Look | undefined) {
    // bodyAttrs is a fixed-format string from resolveLook; pick the values out of it.
    const r = resolveLook(l), b = r.bodyAttrs, get = (n: string) => new RegExp(` data-np-${n}="([^"]*)"`).exec(b)?.[1] ?? null;
    this.art = get("art"); this.wear = get("wear"); this.style = /style="([^"]*)"/.exec(b)?.[1] ?? null;
    this.shaped = b ? "" : null;
    this.overlay = r.overlay(0);
    if (this.e) this.edition = this.e;
  }
  @Input({ required: true }) set edition(e: any) {
    this.e = e;
    const { masthead: m, lead, articles = [], sidebar: side } = e;
    if (!m?.name || !lead?.headline) throw new Error("edition needs masthead.name and lead.headline");
    this.html = this.trust(
      this.overlay + masthead(m) + article(lead, { lead: true })
      + (articles.length ? `<section class="np-articles">${articles.map((a: any) => article(a)).join("")}</section>` : "")
      + (side ? sidebar(side) : ""),
    );
  }
}
