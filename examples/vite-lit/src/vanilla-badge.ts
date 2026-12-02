import tw from "./tailwind.css?tailwind-scoped=shadow-dom";

export class VanillaBadge extends HTMLElement {
  constructor() {
    super();
    const shadow = this.attachShadow({ mode: "open" });
    shadow.adoptedStyleSheets = [tw];
    shadow.innerHTML = `
      <span class="inline-flex items-center rounded-full bg-brand/20 px-2.5 py-0.5 text-xs font-medium text-brand">
        Shadow DOM
      </span>
    `;
  }
}

customElements.define("vanilla-badge", VanillaBadge);
