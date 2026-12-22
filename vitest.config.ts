import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  test: {
    environment: "jsdom",
    include: ["src/**/*.{test,spec}.{ts,tsx}"],
    coverage: {
      reporter: ["text", "lcov", "json-summary"],
      include: ["src/state/**", "src/i18n/**"],
      thresholds: {
        statements: 80,
        branches: 75,
        functions: 85,
        lines: 84,
      },
    },
  },
});
