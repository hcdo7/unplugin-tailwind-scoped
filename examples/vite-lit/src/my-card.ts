import { LitElement, html } from "lit";
import { customElement, state } from "lit/decorators.js";
import tw from "./tailwind.css?tailwind-scoped=shadow-dom";

@customElement("my-card")
export class MyCard extends LitElement {
  static styles = [tw];

  @state()
  private count = 0;

  render() {
    return html`
      <div
        class="max-w-sm rounded-2xl border border-zinc-800 bg-zinc-900 p-6 text-zinc-100 shadow-lg"
      >
        <div class="mb-3 flex items-center justify-between gap-4">
          <h1 class="text-lg font-semibold">tailwindsd + Lit</h1>
          <vanilla-badge></vanilla-badge>
        </div>

        <p class="mb-5 text-sm text-zinc-400">
          Estilos aplicados via <code>CSSStyleSheet</code> diretamente no Shadow
          DOM, usando o token <code>--color-brand</code> do <code>@theme</code>.
        </p>

        <button
          @click=${() => this.count++}
          class="w-full cursor-pointer rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white transition hover:opacity-90"
        >
          Cliques: ${this.count}
        </button>
      </div>
    `;
  }
}
