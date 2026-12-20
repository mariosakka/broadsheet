import { Component, inject, Input } from "@angular/core";
import { DomSanitizer, type SafeHtml } from "@angular/platform-browser";
import { blocks } from "@mariosakka/newsprinter-core";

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
  template: `<div class="np-page"><div class="np-paper" [innerHTML]="html"></div></div>`,
})
export class Newsprinter {
  private trust = useHtml();
  html: SafeHtml = "";
  @Input({ required: true }) set edition(e: any) {
    const { masthead: m, lead, articles = [], sidebar: side } = e;
    if (!m?.name || !lead?.headline) throw new Error("edition needs masthead.name and lead.headline");
    this.html = this.trust(
      masthead(m) + article(lead, { lead: true })
      + (articles.length ? `<section class="np-articles">${articles.map((a: any) => article(a)).join("")}</section>` : "")
      + (side ? sidebar(side) : ""),
    );
  }
}
