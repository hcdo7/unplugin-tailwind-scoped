import { LitElement, html } from "lit";
import tw from "./tailwind.css?tailwind-scoped";

export class LitCard extends LitElement {
  static styles = [tw];

  static properties = {
    count: { type: Number },
  };

  constructor() {
    super();
    this.count = 0;
  }

  render() {
    return html`
      <div
        class="w-80 rounded-2xl border border-zinc-800 bg-zinc-900 p-6 text-zinc-100"
      >
        <div class="mb-3 flex items-center justify-between gap-3">
          <h2 class="text-lg font-semibold">Lit Component</h2>
          <span
            class="rounded-full bg-brand/20 px-2.5 py-0.5 text-xs font-medium text-brand"
          >
            Shadow DOM
          </span>
        </div>

        <p class="mb-5 text-sm text-zinc-400">
          Styled with <code>static styles = [tw]</code> using a shared
          constructable <code>CSSStyleSheet</code>.
        </p>

        <button
          @click=${() => this.count++}
          class="w-full cursor-pointer rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white transition hover:opacity-90"
        >
          Clicks: ${this.count}
        </button>
      </div>
    `;
  }
}

customElements.define("lit-card", LitCard);
