import { defineConfig } from "vite";
import tailwindScoped from "unplugin-tailwind-scoped/vite";

export default defineConfig({
  plugins: [
    tailwindScoped({
      injectGlobal: true,
    }),
  ],
});
