import tw from "./tailwind.css?tailwind-scoped";

export class VanillaCard extends HTMLElement {
  #count = 0;

  constructor() {
    super();
    const shadow = this.attachShadow({ mode: "open" });
    shadow.adoptedStyleSheets = [tw];

    shadow.innerHTML = `
      <div class="w-80 rounded-2xl border border-zinc-800 bg-zinc-900 p-6 text-zinc-100">
        <div class="mb-3 flex items-center justify-between gap-3">
          <h2 class="text-lg font-semibold">Vanilla Element</h2>
          <span class="rounded-full bg-accent/20 px-2.5 py-0.5 text-xs font-medium text-accent">
            Pure JS
          </span>
        </div>

        <p class="mb-5 text-sm text-zinc-400">
          Zero framework — shares the exact same <code>CSSStyleSheet</code> via
          <code>adoptedStyleSheets</code>.
        </p>

        <button
          type="button"
          class="w-full cursor-pointer rounded-lg bg-accent px-4 py-2 text-sm font-medium text-zinc-950 transition hover:opacity-90"
        >
          Clicks: 0
        </button>
      </div>
    `;

    const button = shadow.querySelector("button");
    button?.addEventListener("click", () => {
      this.#count++;
      button.textContent = `Clicks: ${this.#count}`;
    });
  }
}

customElements.define("vanilla-card", VanillaCard);
