import { resolve } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      // Two pages: the main site (/) and the evaluation checklist (/eval)
      input: {
        main: resolve(__dirname, "index.html"),
        eval: resolve(__dirname, "eval.html"),
      },
    },
  },
});
