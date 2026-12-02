import path from "node:path";

const TAILWIND_SCOPED_QUERY_RE = /[?&]tailwind-scoped\b/;
const VIRTUAL_PREFIX = "\0tailwind-scoped:";
const VIRTUAL_SUFFIX = ".js";

export function isTailwindScopedQuery(source: string): boolean {
  return TAILWIND_SCOPED_QUERY_RE.test(source);
}

export function isVirtualId(id: string): boolean {
  return id.startsWith(VIRTUAL_PREFIX);
}

export function toVirtualId(
  source: string,
  importer: string | undefined,
  rootDir: string,
): string {
  const cleanSource = source.replace(TAILWIND_SCOPED_QUERY_RE, "");
  const base = importer ? path.dirname(importer) : rootDir;
  const resolvedPath = path.resolve(base, cleanSource);

  return `${VIRTUAL_PREFIX}${resolvedPath}${VIRTUAL_SUFFIX}`;
}

export function fromVirtualId(id: string): string {
  return id.slice(VIRTUAL_PREFIX.length, -VIRTUAL_SUFFIX.length);
}
