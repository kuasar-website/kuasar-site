import { defineConfig } from "@playwright/test";

// The scroll sequence needs the real application, so this suite has no server of its own:
// check-routes.mjs runs it against the production build it has just started.
export default defineConfig({
  testDir: ".",
  testMatch: "sequence.browser.ts",
  retries: process.env.CI ? 1 : 0,
  reporter: "list",
  use: {
    baseURL: process.env.SEQUENCE_URL ?? "http://127.0.0.1:4176",
    viewport: { width: 1280, height: 800 },
  },
  projects: [
    { name: "chromium", use: { browserName: "chromium" } },
    { name: "firefox", use: { browserName: "firefox" } },
  ],
});
