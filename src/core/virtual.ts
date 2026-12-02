import path from "node:path";
import type { ScopedMode } from "./options.js";

const VIRTUAL_PREFIX = "\0tailwind-scoped:";
const VIRTUAL_SUFFIX = ".js";
const QUERY_PARAM = "tailwind-scoped";

export interface VirtualIdInfo {
  mode: ScopedMode;
  filePath: string;
}

function splitSource(source: string): [filePart: string, queryPart: string] {
  const queryIndex = source.indexOf("?");
  if (queryIndex === -1) return [source, ""];
  return [source.slice(0, queryIndex), source.slice(queryIndex + 1)];
}

export function isTailwindScopedQuery(source: string): boolean {
  const [, query] = splitSource(source);
  if (!query) return false;
  return new URLSearchParams(query).has(QUERY_PARAM);
}

export function isVirtualId(id: string): boolean {
  return id.startsWith(VIRTUAL_PREFIX);
}

export function toVirtualId(
  source: string,
  importer: string | undefined,
  rootDir: string,
  defaultMode: ScopedMode,
): string {
  const [filePart, query] = splitSource(source);
  const params = new URLSearchParams(query);
  const rawMode = params.get(QUERY_PARAM);

  const mode: ScopedMode =
    rawMode === "shadow-dom" || rawMode === "sheet" ? rawMode : defaultMode;

  const base = importer ? path.dirname(importer) : rootDir;
  const resolvedPath = path.resolve(base, filePart);

  return `${VIRTUAL_PREFIX}${mode}:${resolvedPath}${VIRTUAL_SUFFIX}`;
}

export function fromVirtualId(id: string): VirtualIdInfo {
  const withoutPrefix = id.slice(VIRTUAL_PREFIX.length, -VIRTUAL_SUFFIX.length);
  const colonIndex = withoutPrefix.indexOf(":");
  const mode = withoutPrefix.slice(0, colonIndex) as ScopedMode;
  const filePath = withoutPrefix.slice(colonIndex + 1);

  return { mode, filePath };
}
