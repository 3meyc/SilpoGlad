import { svelte } from "@sveltejs/vite-plugin-svelte";
import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vitest/config";

const DEV_SERVER_PORT = 5173;

export default defineConfig({
  plugins: [svelte()],
  resolve: {
    alias: {
      "@app-types": fileURLToPath(new URL("./src/scripts/types", import.meta.url)),
      "@scripts": fileURLToPath(new URL("./src/scripts", import.meta.url)),
      "@consts": fileURLToPath(new URL("./src/scripts/consts", import.meta.url)),
      "@stores": fileURLToPath(new URL("./src/scripts/stores", import.meta.url)),
      "@helpers": fileURLToPath(new URL("./src/scripts/helpers", import.meta.url)),
      "@services": fileURLToPath(new URL("./src/scripts/services", import.meta.url)),
      "@lib": fileURLToPath(new URL("./src/lib", import.meta.url)),
    },
  },
  server: {
    port: DEV_SERVER_PORT,
    strictPort: false,
    host: "localhost",
  },
  test: {
    environment: "jsdom",
    exclude: ["node_modules/**", "dist/**"],
  },
});
