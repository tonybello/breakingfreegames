import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const root = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
  resolve: {
    alias: {
      "@bfg/shared": path.resolve(root, "../../packages/shared/src/index.ts"),
      "@bfg/firebase-config/paths": path.resolve(root, "../../packages/firebase-config/src/paths.ts"),
    },
  },
});
