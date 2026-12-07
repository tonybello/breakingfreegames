import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const root = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  cacheDir: path.join(os.tmpdir(), "bfg-vite"),
  plugins: [react()],
  resolve: {
    alias: {
      "@bfg/shared": path.resolve(root, "../../packages/shared/src/index.ts"),
      "@bfg/game-engine": path.resolve(root, "../../packages/game-engine/src/index.ts"),
      "@bfg/firebase-config/client": path.resolve(root, "../../packages/firebase-config/src/client.ts"),
    },
  },
  server: {
    port: 5173,
    fs: { allow: [path.resolve(root, "../..")] },
    proxy: {
      "/api": { target: "http://127.0.0.1:8081", changeOrigin: true },
    },
  },
});
