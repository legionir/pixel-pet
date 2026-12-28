import { defineConfig } from "vite";

// Builds the framework-free engine bundle: lib/pixel-pet.js (ESM) and lib/pixel-pet.umd.js (<script> global `PixelPet`).
export default defineConfig({
  build: {
    outDir: "lib",
    emptyOutDir: true,
    copyPublicDir: false,
    sourcemap: false,
    lib: {
      entry: "src/lib/index.ts",
      name: "PixelPet",
      formats: ["es", "umd"],
      fileName: (format) => (format === "es" ? "pixel-pet.js" : "pixel-pet.umd.js"),
    },
  },
});
