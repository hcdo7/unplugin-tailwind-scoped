export interface CssTransformResult {
  scopedCss: string;
  globalCss: string;
  importRules: string[];
}

const GLOBAL_BLOCK_AT_RULES = ["@property", "@font-face"] as const;

function matchesAtRule(css: string, index: number, rule: string): boolean {
  if (!css.startsWith(rule, index)) return false;
  const nextChar = css[index + rule.length];
  return nextChar === undefined || /[\s{"'(]/.test(nextChar);
}

function matchesGlobalBlockAtRule(css: string, index: number): boolean {
  return GLOBAL_BLOCK_AT_RULES.some((rule) => matchesAtRule(css, index, rule));
}

function skipComment(css: string, index: number): number {
  const end = css.indexOf("*/", index + 2);
  return end === -1 ? css.length : end + 2;
}

function skipString(css: string, index: number): number {
  const quote = css[index];
  let j = index + 1;
  while (j < css.length) {
    if (css[j] === "\\") {
      j += 2;
      continue;
    }
    if (css[j] === quote) return j + 1;
    j++;
  }
  return j;
}

/**
 * Extracts:
 * - `@import ...;` statements (forbidden in `CSSStyleSheet.replaceSync()` everywhere)
 * - `@property` and `@font-face` blocks when `extractShadowGlobals` is true
 *   (ignored inside Shadow DOM, valid in `document.adoptedStyleSheets`)
 */
export function extractIncompatibleAtRules(
  css: string,
  extractShadowGlobals: boolean,
): CssTransformResult {
  const globalBlocks: string[] = [];
  const importRules: string[] = [];
  let scopedCss = "";
  let i = 0;

  while (i < css.length) {
    if (css[i] === "/" && css[i + 1] === "*") {
      const next = skipComment(css, i);
      scopedCss += css.slice(i, next);
      i = next;
      continue;
    }

    if (css[i] === '"' || css[i] === "'") {
      const next = skipString(css, i);
      scopedCss += css.slice(i, next);
      i = next;
      continue;
    }

    // Extract `@import ...;` (statement at-rule ending with `;`)
    if (css[i] === "@" && matchesAtRule(css, i, "@import")) {
      let j = i;
      while (j < css.length) {
        if (css[j] === "/" && css[j + 1] === "*") {
          j = skipComment(css, j);
          continue;
        }
        if (css[j] === '"' || css[j] === "'") {
          j = skipString(css, j);
          continue;
        }
        if (css[j] === ";") {
          j++;
          break;
        }
        j++;
      }
      importRules.push(css.slice(i, j).trim());
      i = j;
      continue;
    }

    // Extract `@property` and `@font-face` blocks (Shadow DOM only)
    if (extractShadowGlobals && css[i] === "@" && matchesGlobalBlockAtRule(css, i)) {
      let j = i;
      let depth = 0;
      let opened = false;

      while (j < css.length) {
        if (css[j] === "/" && css[j + 1] === "*") {
          j = skipComment(css, j);
          continue;
        }
        if (css[j] === '"' || css[j] === "'") {
          j = skipString(css, j);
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
    importRules,
  };
}

/**
 * Rewrites `:root` selectors for Shadow DOM:
 * - `:root, :host` / `html, :host` → `:host`
 * - `:root.dark[data-theme="dark"]` → `:host(.dark[data-theme="dark"])`
 * - `:root` → `:host`
 */
export function rewriteRootSelectors(css: string): string {
  const deduped = css
    .replace(/:root\s*,\s*:host\b/g, ":host")
    .replace(/:host\s*,\s*:root\b/g, ":host")
    .replace(/\bhtml\s*,\s*:host\b/g, ":host")
    .replace(/:host\s*,\s*html\b/g, ":host");

  let result = "";
  let i = 0;

  while (i < deduped.length) {
    if (deduped[i] === "/" && deduped[i + 1] === "*") {
      const next = skipComment(deduped, i);
      result += deduped.slice(i, next);
      i = next;
      continue;
    }

    if (deduped[i] === '"' || deduped[i] === "'") {
      const next = skipString(deduped, i);
      result += deduped.slice(i, next);
      i = next;
      continue;
    }

    if (
      deduped.startsWith(":root", i) &&
      (i === 0 || !/[\w-]/.test(deduped[i - 1])) &&
      !/[\w-]/.test(deduped[i + 5] ?? "")
    ) {
      let j = i + 5;
      let bracketDepth = 0;
      let parenDepth = 0;

      // Consume any compound modifiers attached directly to `:root` (e.g. `.dark`, `[data-theme="dark"]`, `:not(.light)`)
      while (j < deduped.length) {
        const ch = deduped[j];

        if (ch === '"' || ch === "'") {
          j = skipString(deduped, j);
          continue;
        }
        if (ch === "[") {
          bracketDepth++;
          j++;
          continue;
        }
        if (ch === "]" && bracketDepth > 0) {
          bracketDepth--;
          j++;
          continue;
        }
        if (ch === "(") {
          parenDepth++;
          j++;
          continue;
        }
        if (ch === ")" && parenDepth > 0) {
          parenDepth--;
          j++;
          continue;
        }

        if (
          bracketDepth === 0 &&
          parenDepth === 0 &&
          /[\s,{}>+~;)]/.test(ch)
        ) {
          break;
        }

        j++;
      }

      const modifier = deduped.slice(i + 5, j);
      result += modifier ? `:host(${modifier})` : ":host";
      i = j;
      continue;
    }

    result += deduped[i];
    i++;
  }

  return result;
}

/**
 * Adapts compiled Tailwind CSS for `CSSStyleSheet` (and Shadow DOM when `shadowDom` is true).
 */
export function transformScopedCss(
  css: string,
  shadowDom: boolean,
): CssTransformResult {
  const { scopedCss, globalCss, importRules } = extractIncompatibleAtRules(
    css,
    shadowDom,
  );

  return {
    scopedCss: shadowDom ? rewriteRootSelectors(scopedCss) : scopedCss,
    globalCss,
    importRules,
  };
}
