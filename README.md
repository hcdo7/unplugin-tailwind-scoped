# unplugin-tailwind-scoped

[![npm version](https://img.shields.io/npm/v/unplugin-tailwind-scoped.svg)](https://www.npmjs.com/package/unplugin-tailwind-scoped)

Import Tailwind CSS as scoped `CSSStyleSheet` modules universally. Powered by [unplugin](https://github.com/unjs/unplugin).

> [!WARNING]
> **Early development:** This project is still in its early stages (`0.x`). APIs and behavior may change between versions, and some CSS / Shadow DOM edge cases (such as HMR in-place updates or bundler path aliases) may not be 100% functional yet.

- Works with **Shadow DOM**, **Lit**, and **vanilla Web Components**
- Zero global `<style>` or `.css` leakage — exports a constructable `CSSStyleSheet`
- Opt-in **Shadow DOM mode** (`?tailwind-scoped=shadow-dom`): rewrites `:root` (including modifiers like `:root.dark` and `:root[data-theme="dark"]`) to `:host` / `:host(...)`, and extracts `@property`, `@font-face`, and external `@import`
- Full Tailwind CSS v4 support (`@theme`, `@utility`, `@apply`, `source(...)`, `@source not`)
- SSR-safe (`typeof CSSStyleSheet !== "undefined"`)
- Supports **Vite**, **Rollup**, **Rolldown**, **Webpack**, **Rspack**, and **esbuild**

```ts
import tw from './tailwind.css?tailwind-scoped=shadow-dom'

// Vanilla Shadow DOM
const shadow = this.attachShadow({ mode: 'open' })
shadow.adoptedStyleSheets = [tw]

// Lit
class MyCard extends LitElement {
  static styles = [tw]
}
```

## Install

```bash
pnpm add -D unplugin-tailwind-scoped tailwindcss
```

<details>
<summary>Vite</summary><br>

```ts
// vite.config.ts
import { defineConfig } from 'vite'
import TailwindScoped from 'unplugin-tailwind-scoped/vite'

export default defineConfig({
  plugins: [
    TailwindScoped(),
  ],
})
```

<br></details>

<details>
<summary>Rollup</summary><br>

```ts
// rollup.config.js
import TailwindScoped from 'unplugin-tailwind-scoped/rollup'

export default {
  plugins: [
    TailwindScoped(),
  ],
}
```

<br></details>

<details>
<summary>Rolldown</summary><br>

```ts
// rolldown.config.js
import TailwindScoped from 'unplugin-tailwind-scoped/rolldown'

export default {
  plugins: [
    TailwindScoped(),
  ],
}
```

<br></details>

<details>
<summary>Webpack</summary><br>

```js
// webpack.config.js
module.exports = {
  plugins: [
    require('unplugin-tailwind-scoped/webpack').default(),
  ],
}
```

<br></details>

<details>
<summary>Rspack</summary><br>

```js
// rspack.config.js
module.exports = {
  plugins: [
    require('unplugin-tailwind-scoped/rspack').default(),
  ],
}
```

<br></details>

<details>
<summary>esbuild</summary><br>

```ts
// esbuild.config.ts
import { build } from 'esbuild'
import TailwindScoped from 'unplugin-tailwind-scoped/esbuild'

build({
  plugins: [
    TailwindScoped(),
  ],
})
```

<br></details>

## Usage

Create your Tailwind CSS entry file as usual:

```css
/* src/tailwind.css */
@import "tailwindcss";

@theme {
  --color-brand: #6366f1;
}
```

Import it with `?tailwind-scoped` (plain `CSSStyleSheet`) or `?tailwind-scoped=shadow-dom` (Shadow DOM mode):

### Lit

```ts
import { LitElement, html } from 'lit'
import { customElement } from 'lit/decorators.js'
import tw from './tailwind.css?tailwind-scoped=shadow-dom'

@customElement('my-card')
export class MyCard extends LitElement {
  static styles = [tw]

  render() {
    return html`
      <div class="rounded-2xl bg-zinc-900 p-6 text-white shadow-lg">
        <button class="rounded-lg bg-brand px-4 py-2">Click me</button>
      </div>
    `
  }
}
```

### Vanilla Web Component

```ts
import tw from './tailwind.css?tailwind-scoped=shadow-dom'

class VanillaBadge extends HTMLElement {
  constructor() {
    super()
    const shadow = this.attachShadow({ mode: 'open' })
    shadow.adoptedStyleSheets = [tw]
    shadow.innerHTML = `
      <span class="rounded-full bg-brand/20 px-2.5 py-0.5 text-xs text-brand">
        Shadow DOM
      </span>
    `
  }
}

customElements.define('vanilla-badge', VanillaBadge)
```

### Modes (`sheet` vs `shadow-dom`)

| Import query | Behavior |
| :--- | :--- |
| `?tailwind-scoped` | Uses the plugin's default `mode` (`"sheet"` by default) |
| `?tailwind-scoped=sheet` | Plain `CSSStyleSheet` (suitable for `document.adoptedStyleSheets`); extracts external `@import` rules forbidden by `replaceSync()` |
| `?tailwind-scoped=shadow-dom` | Adapts CSS for Shadow DOM: rewrites `:root`, `:root.dark`, `:root[attr]` and `html, :host` to `:host` / `:host(...)`, and extracts `@property`, `@font-face`, and external `@import` |

### Multiple Themes & Hybrid Light/Shadow DOM

Each `.css?tailwind-scoped` file compiles into its own independent `CSSStyleSheet`. If your app also uses global Tailwind CSS (`@tailwindcss/vite`), use Tailwind v4's `@source not` and `source(...)` to avoid duplicating utilities:

```css
/* src/global.css — Light DOM */
@import "tailwindcss";
@source not "./components";
```

```css
/* src/shadow.css — Shadow DOM components */
@import "tailwindcss" source("./components");

@theme {
  --color-brand: #dc2626;
}
```

## TypeScript

Add the client type reference to your `vite-env.d.ts` (or `env.d.ts`):

```ts
/// <reference types="unplugin-tailwind-scoped/client" />
```

Or add it to `tsconfig.json`:

```json
{
  "compilerOptions": {
    "types": ["unplugin-tailwind-scoped/client"]
  }
}
```

## Configuration

```ts
TailwindScoped({
  // Default mode for bare `?tailwind-scoped` imports: "sheet" | "shadow-dom" (default: "sheet")
  mode: 'sheet',

  // Inject extracted global-only rules (`@property`, `@font-face`, external `@import`)
  // into `document.adoptedStyleSheets` / `document.head` once (deduplicated).
  // Set to `true` if your app does not load Tailwind globally (default: false)
  injectGlobal: false,

  // Optimize and minify the compiled CSS (default: true)
  optimize: true,
  // Or fine-grained control:
  // optimize: { minify: false },
})
```

## Examples & Playground

- **Online Playground (StackBlitz):** [Open `playground/`](https://stackblitz.com/github/hcdo7/unplugin-tailwind-scoped/tree/main/playground)
- **Vite + Lit:** [`examples/vite-lit`](./examples/vite-lit)
- **Vite + Vanilla JS:** [`examples/vite-vanilla`](./examples/vite-vanilla)

```bash
pnpm --dir examples/vite-lit install
pnpm --dir examples/vite-lit run dev
```

## License

[MIT](./LICENSE) License © 2026 [hcdo](https://github.com/hcdo7)
