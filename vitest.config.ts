import { defineConfig } from "vitest/config";

// Backend unit tests live next to each service in `tests/`.
export default defineConfig({
  test: {
    include: ["services/*/tests/**/*.test.ts", "packages/*/tests/**/*.test.ts"],
    environment: "node",
    // dummy values so modules that validate env at import time can load
    env: {
      NODE_ENV: "test",
      INTERNAL_API_KEY: "test-internal-key-0123456789",
      LOG_LEVEL: "silent",
    },
  },
});
