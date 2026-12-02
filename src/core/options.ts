export interface PluginOptions {
  /**
   * Optimize and minify the output CSS.
   */
  optimize?: boolean | { minify?: boolean };
}

export interface ResolvedOptions {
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
    optimize: shouldOptimize,
    minify,
  };
}
