export interface ShadowTransformResult {
  scopedCss: string;
  globalCss: string;
}

const GLOBAL_AT_RULES = ["@property", "@font-face"] as const;

function matchesGlobalAtRule(css: string, index: number): boolean {
  for (const rule of GLOBAL_AT_RULES) {
    if (!css.startsWith(rule, index)) continue;
    const nextChar = css[index + rule.length];
    if (nextChar === undefined || /[\s{]/.test(nextChar)) {
      return true;
    }
  }
  return false;
}

/**
 * Extracts `@property` and `@font-face` blocks that browsers ignore inside Shadow DOM,
 * preserving string literals and comments accurately.
 */
function extractGlobalAtRules(css: string): ShadowTransformResult {
  const globalBlocks: string[] = [];
  let scopedCss = "";
  let i = 0;

  while (i < css.length) {
    // Preserve comments
    if (css[i] === "/" && css[i + 1] === "*") {
      const end = css.indexOf("*/", i + 2);
      const sliceEnd = end === -1 ? css.length : end + 2;
      scopedCss += css.slice(i, sliceEnd);
      i = sliceEnd;
      continue;
    }

    // Preserve string literals
    if (css[i] === '"' || css[i] === "'") {
      const quote = css[i];
      let j = i + 1;
      while (j < css.length) {
        if (css[j] === "\\") {
          j += 2;
          continue;
        }
        if (css[j] === quote) {
          j++;
          break;
        }
        j++;
      }
      scopedCss += css.slice(i, j);
      i = j;
      continue;
    }

    // Extract `@property` and `@font-face` blocks
    if (css[i] === "@" && matchesGlobalAtRule(css, i)) {
      let j = i;
      let depth = 0;
      let opened = false;

      while (j < css.length) {
        if (css[j] === "/" && css[j + 1] === "*") {
          const end = css.indexOf("*/", j + 2);
          j = end === -1 ? css.length : end + 2;
          continue;
        }
        if (css[j] === '"' || css[j] === "'") {
          const quote = css[j];
          j++;
          while (j < css.length) {
            if (css[j] === "\\") {
              j += 2;
              continue;
            }
            if (css[j] === quote) {
              j++;
              break;
            }
            j++;
          }
          continue;
        }

        if (css[j] === "{") {
          depth++;
          opened = true;
        } else if (css[j] === "}") {
          depth--;
          if (opened && depth === 0) {
            j++;
            break;
          }
        }
        j++;
      }

      globalBlocks.push(css.slice(i, j).trim());
      i = j;
      continue;
    }

    scopedCss += css[i];
    i++;
  }

  return {
    scopedCss,
    globalCss: globalBlocks.join("\n"),
  };
}

/**
 * Adapts compiled Tailwind CSS for use inside a Shadow Root (`mode: "shadow-dom"`):
 * - Extracts `@property` and `@font-face` into `globalCss` (ignored inside Shadow DOM)
 * - Rewrites `:root` / `html, :host` selectors to `:host` in `scopedCss`
 */
export function transformForShadowDom(css: string): ShadowTransformResult {
  const { scopedCss, globalCss } = extractGlobalAtRules(css);

  const adaptedScopedCss = scopedCss
    // Deduplicate selectors that Tailwind v4 already emits as `:root, :host` or `html, :host`
    .replace(/:root\s*,\s*:host\b/g, ":host")
    .replace(/:host\s*,\s*:root\b/g, ":host")
    .replace(/\bhtml\s*,\s*:host\b/g, ":host")
    .replace(/:host\s*,\s*html\b/g, ":host")
    // Replace any standalone `:root` selector with `:host`
    .replace(/(?<![\w-]):root(?![\w-])/g, ":host");

  return {
    scopedCss: adaptedScopedCss,
    globalCss,
  };
}
