export type ScopedMode = "sheet" | "shadow-dom";

export interface PluginOptions {
  /**
   * Default mode for `?tailwind-scoped` imports.
   * Can be overridden per import with `?tailwind-scoped=shadow-dom` or `?tailwind-scoped=sheet`.
   * @default "sheet"
   */
  mode?: ScopedMode;

  /**
   * Optimize and minify the output CSS.
   * @default true
   */
  optimize?: boolean | { minify?: boolean };
}

export interface ResolvedOptions {
  mode: ScopedMode;
  optimize: boolean;
  minify: boolean;
}

export function resolveOptions(options: PluginOptions = {}): ResolvedOptions {
  const shouldOptimize = options.optimize !== false;
  const minify =
    typeof options.optimize === "object"
      ? options.optimize.minify !== false
      : shouldOptimize;

  return {
    mode: options.mode ?? "sheet",
    optimize: shouldOptimize,
    minify,
  };
}
