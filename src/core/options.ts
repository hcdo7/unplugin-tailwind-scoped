export type ScopedMode = "sheet" | "shadow-dom";

export interface PluginOptions {
  /**
   * Default mode for `?tailwind-scoped` imports.
   * Can be overridden per import with `?tailwind-scoped=shadow-dom` or `?tailwind-scoped=sheet`.
   * @default "sheet"
   */
  mode?: ScopedMode;

  /**
   * Inject global-only CSS rules (`@property`, `@font-face`, external `@import`)
   * into the document. Set to `true` if your app does not load Tailwind globally.
   * @default false
   */
  injectGlobal?: boolean;

  /**
   * Optimize and minify the output CSS.
   * @default true
   */
  optimize?: boolean | { minify?: boolean };
}

export interface ResolvedOptions {
  mode: ScopedMode;
  injectGlobal: boolean;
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
    injectGlobal: options.injectGlobal ?? false,
    optimize: shouldOptimize,
    minify,
  };
}
