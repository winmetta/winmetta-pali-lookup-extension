import { defineConfig } from "vite";

// Two entries: the side panel page and the service worker. public/ holds the manifest.
export default defineConfig({
  build: {
    modulePreload: false,
    rollupOptions: {
      input: { sidepanel: "sidepanel.html", background: "src/background.ts" },
      output: { entryFileNames: "[name].js" },
    },
  },
});
