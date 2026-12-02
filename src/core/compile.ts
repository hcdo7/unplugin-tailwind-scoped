import fs from "node:fs/promises";
import path from "node:path";
import { compile, optimize } from "@tailwindcss/node";
import { Scanner } from "@tailwindcss/oxide";
import type { ResolvedOptions, ScopedMode } from "./options.js";
import { transformForShadowDom } from "./transform.js";

export interface CompileContext {
  filePath: string;
  mode: ScopedMode;
  rootDir: string;
  options: ResolvedOptions;
  onWatchFile?: (file: string) => void;
}

export async function compileTailwindScoped({
  filePath,
  mode,
  rootDir,
  options,
  onWatchFile,
}: CompileContext): Promise<string> {
  const src = await fs.readFile(filePath, "utf-8");

  onWatchFile?.(filePath);

  const compiler = await compile(src, {
    base: path.dirname(filePath),
    onDependency: (depPath) => {
      onWatchFile?.(depPath);
    },
  });

  const sources = (
    compiler.root === "none"
      ? []
      : compiler.root === null
        ? [{ base: rootDir, pattern: "**/*", negated: false }]
        : [{ ...compiler.root, negated: false }]
  ).concat(compiler.sources);

  const scanner = new Scanner({ sources });
  const candidates = scanner.scan();

  for (const file of scanner.files) {
    onWatchFile?.(file);
  }

  let scopedCss = compiler.build(candidates);
  let globalCss = "";

  if (mode === "shadow-dom") {
    const transformed = transformForShadowDom(scopedCss);
    scopedCss = transformed.scopedCss;
    globalCss = transformed.globalCss;
  }

  if (options.optimize) {
    scopedCss = optimize(scopedCss, { minify: options.minify }).code;
    if (globalCss) {
      globalCss = optimize(globalCss, { minify: options.minify }).code;
    }
  }

  const globalInjection =
    options.injectGlobal && globalCss
      ? `
if (typeof document !== "undefined" && typeof CSSStyleSheet !== "undefined") {
  const key = Symbol.for("unplugin-tailwind-scoped:global");
  const registry = (globalThis[key] ??= new Set());
  const globalCss = ${JSON.stringify(globalCss)};
  if (!registry.has(globalCss)) {
    registry.add(globalCss);
    const globalSheet = new CSSStyleSheet();
    globalSheet.replaceSync(globalCss);
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, globalSheet];
  }
}`
      : "";

  return `
const sheet = typeof CSSStyleSheet !== "undefined" ? new CSSStyleSheet() : null;
sheet?.replaceSync(${JSON.stringify(scopedCss)});${globalInjection}
export default sheet;
`;
}
