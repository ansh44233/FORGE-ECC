import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // Only FORGE's own tests. bench/arena/tasks/*/repo/test/*.test.js are arena task fixtures that
    // fail on purpose until an agent fixes them; they run inside throwaway repos, never here.
    include: ["tests/**/*.test.ts"],
  },
});
