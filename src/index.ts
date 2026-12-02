import { createUnplugin } from "unplugin";
import { compileTailwindScoped } from "./core/compile.js";
import { resolveOptions, type PluginOptions } from "./core/options.js";
import {
  fromVirtualId,
  isTailwindScopedQuery,
  isVirtualId,
  toVirtualId,
} from "./core/virtual.js";

export type { PluginOptions, ScopedMode } from "./core/options.js";

export const unplugin = createUnplugin((rawOptions: PluginOptions = {}) => {
  const options = resolveOptions(rawOptions);
  let rootDir = process.cwd();

  return {
    name: "unplugin-tailwind-scoped",
    enforce: "pre",

    vite: {
      configResolved(config) {
        rootDir = config.root;
      },
    },

    resolveId(source, importer) {
      if (!isTailwindScopedQuery(source)) return null;
      return toVirtualId(source, importer, rootDir, options.mode);
    },

    async load(id) {
      if (!isVirtualId(id)) return null;

      const { filePath, mode } = fromVirtualId(id);

      return compileTailwindScoped({
        filePath,
        mode,
        rootDir,
        options,
        onWatchFile: (file) => this.addWatchFile(file),
      });
    },
  };
});

export default unplugin;
