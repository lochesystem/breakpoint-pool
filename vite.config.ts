import { defineConfig } from "vite";
export default defineConfig({
  base: "./",
  build: {
    assetsInlineLimit: 32000,
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
});
