# unplugin-tailwind-scoped

[![npm version](https://img.shields.io/npm/v/unplugin-tailwind-scoped.svg)](https://www.npmjs.com/package/unplugin-tailwind-scoped)

Import Tailwind CSS as scoped `CSSStyleSheet` modules universally. Powered by [unplugin](https://github.com/unjs/unplugin).

- Works with **Shadow DOM**, **Lit**, and **vanilla Web Components**
- Zero global `<style>` or `.css` leakage — exports a constructable `CSSStyleSheet`
- Full Tailwind CSS v4 support (`@theme`, `@utility`, `@apply`, `source(...)`)
- Supports **Vite**, **Rollup**, **Rolldown**, **Webpack**, **Rspack**, and **esbuild**

```ts
import tw from './tailwind.css?tailwind-scoped'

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

Import it with the `?tailwind-scoped` query wherever you need a `CSSStyleSheet`:

### Lit

```ts
import { LitElement, html } from 'lit'
import { customElement } from 'lit/decorators.js'
import tw from './tailwind.css?tailwind-scoped'

@customElement('my-card')
export class MyCard extends LitElement {
  static styles = [tw]

  render() {
    return html`
      <div class="rounded-2xl bg-zinc-900 p-6 text-white">
        <button class="rounded-lg bg-brand px-4 py-2">Click me</button>
      </div>
    `
  }
}
```

### Vanilla Web Component

```ts
import tw from './tailwind.css?tailwind-scoped'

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

### Multiple Themes & Scoped Sources

Each `.css?tailwind-scoped` file compiles into its own independent `CSSStyleSheet`. You can combine this with Tailwind v4's `source(...)` to scope scanning per directory:

```css
/* src/admin.css */
@import "tailwindcss" source("./components/admin");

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
  // Optimize and minify the compiled CSS (default: true)
  optimize: true,
  // Or fine-grained control:
  // optimize: { minify: false },
})
```

## Examples

Check out the working example in [`examples/vite-lit`](./examples/vite-lit):

```bash
pnpm --dir examples/vite-lit install
pnpm --dir examples/vite-lit run dev
```

## License

[MIT](./LICENSE) License © 2026 [hcdo](https://github.com/hcdo7)
