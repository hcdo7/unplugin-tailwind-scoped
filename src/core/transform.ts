/**
 * Adapts compiled Tailwind CSS for use inside a Shadow Root (`mode: "shadow-dom"`).
 */
export function transformForShadowDom(css: string): string {
  return (
    css
      // Deduplicate selectors that Tailwind v4 already emits as `:root, :host` or `html, :host`
      .replace(/:root\s*,\s*:host\b/g, ":host")
      .replace(/:host\s*,\s*:root\b/g, ":host")
      .replace(/\bhtml\s*,\s*:host\b/g, ":host")
      .replace(/:host\s*,\s*html\b/g, ":host")
      // Replace any standalone `:root` selector with `:host`
      .replace(/(?<![\w-]):root(?![\w-])/g, ":host")
  );
}
