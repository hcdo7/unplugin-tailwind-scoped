import tw from "./tailwind.css?tailwind-scoped=shadow-dom";

export class CounterCard extends HTMLElement {
  #count = 0;

  constructor() {
    super();
    const shadow = this.attachShadow({ mode: "open" });
    shadow.adoptedStyleSheets = [tw];

    shadow.innerHTML = `
      <div class="max-w-sm rounded-2xl border border-zinc-800 bg-zinc-900 p-6 text-zinc-100">
        <div class="mb-3 flex items-center justify-between gap-4">
          <h1 class="text-lg font-semibold">Vanilla Shadow DOM</h1>
          <span class="inline-flex items-center rounded-full bg-brand/20 px-2.5 py-0.5 text-xs font-medium text-brand">
            Pure JS
          </span>
        </div>

        <p class="mb-5 text-sm text-zinc-400">
          Web Component nativo sem framework, estilizado com
          <code>CSSStyleSheet</code> e token <code>--color-brand</code>.
        </p>

        <button
          type="button"
          class="w-full cursor-pointer rounded-lg bg-brand px-4 py-2 text-sm font-medium text-zinc-950 transition hover:opacity-90"
        >
          Cliques: 0
        </button>
      </div>
    `;

    const button = shadow.querySelector("button");
    button?.addEventListener("click", () => {
      this.#count++;
      button.textContent = `Cliques: ${this.#count}`;
    });
  }
}

customElements.define("counter-card", CounterCard);
