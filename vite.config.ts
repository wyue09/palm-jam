import { defineConfig } from "vitest/config";

export default defineConfig({
  base: "./",
  build: {
    chunkSizeWarningLimit: 560,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("@mediapipe/tasks-vision")) {
            return "vendor-mediapipe";
          }

          if (id.includes("pixi.js") || id.includes("@pixi")) {
            return "vendor-pixi";
          }

          if (id.includes("tone") || id.includes("standardized-audio-context")) {
            return "vendor-audio";
          }

          if (id.includes("matter-js")) {
            return "vendor-physics";
          }

          if (id.includes("node_modules")) {
            return "vendor";
          }

          return undefined;
        },
      },
    },
  },
  test: {
    exclude: ["tests/**", "node_modules/**", "dist/**", ".tools/**"],
  },
});
