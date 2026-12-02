import fs from "node:fs/promises";
import path from "node:path";
import { compile, optimize } from "@tailwindcss/node";
import { Scanner } from "@tailwindcss/oxide";
import type { ResolvedOptions, ScopedMode } from "./options.js";
import { transformScopedCss } from "./transform.js";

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

  const rawCss = compiler.build(candidates);
  let { scopedCss, globalCss, importRules } = transformScopedCss(
    rawCss,
    mode === "shadow-dom",
  );

  if (options.optimize) {
    scopedCss = optimize(scopedCss, { minify: options.minify }).code;
    if (globalCss) {
      globalCss = optimize(globalCss, { minify: options.minify }).code;
    }
  }

  const globalSheetInjection =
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

  const importCss = importRules.join("\n");
  const importInjection =
    options.injectGlobal && importCss
      ? `
if (typeof document !== "undefined") {
  const key = Symbol.for("unplugin-tailwind-scoped:imports");
  const registry = (globalThis[key] ??= new Set());
  const importCss = ${JSON.stringify(importCss)};
  if (!registry.has(importCss)) {
    registry.add(importCss);
    const style = document.createElement("style");
    style.setAttribute("data-tailwind-scoped-imports", "");
    style.textContent = importCss;
    document.head.appendChild(style);
  }
}`
      : "";

  return `
const sheet = typeof CSSStyleSheet !== "undefined" ? new CSSStyleSheet() : null;
sheet?.replaceSync(${JSON.stringify(scopedCss)});${globalSheetInjection}${importInjection}
export default sheet;
`;
}
