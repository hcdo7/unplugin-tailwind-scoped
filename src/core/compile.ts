import fs from "node:fs/promises";
import path from "node:path";
import { compile, optimize } from "@tailwindcss/node";
import { Scanner } from "@tailwindcss/oxide";
import type { ResolvedOptions } from "./options.js";

export interface CompileContext {
  filePath: string;
  rootDir: string;
  options: ResolvedOptions;
  onWatchFile?: (file: string) => void;
}

export async function compileTailwindScoped({
  filePath,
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

  let css = compiler.build(candidates);

  if (options.optimize) {
    css = optimize(css, { minify: options.minify }).code;
  }

  return `
import { createScopedSheet } from "unplugin-tailwind-scoped/runtime";
export default createScopedSheet(${JSON.stringify(css)});
`;
}
