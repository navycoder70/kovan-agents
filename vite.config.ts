import { defineConfig } from "vitest/config";
export default defineConfig({
  base: "/kovan-agents/",
  test: { include: ["tests/*.test.ts"] },
});
