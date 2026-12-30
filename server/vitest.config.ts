import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  // phoneSync.test.ts runs the app's own uploader against this server.
  resolve: {
    alias: { "@": fileURLToPath(new URL("../client/src", import.meta.url)) },
  },
  test: { globalSetup: "test/globalSetup.ts" },
});
