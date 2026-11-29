import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";
import { quickCombos } from "../../scripts/smoke-combos";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  define: {
    // How many stacks CI installs, builds, lints and tests on every change (`pnpm smoke --quick`).
    __TESTED_STACKS__: JSON.stringify(quickCombos.length),
  },
  test: {
    name: "web",
    include: ["test/**/*.test.ts"],
  },
});
