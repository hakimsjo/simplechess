import { defineConfig } from "@playwright/test";
const pages = process.env.PAGES_BUILD === "true";
const live = process.env.LIVE_URL;
const origin = pages ? "http://localhost:4176" : "http://localhost:4175";
export default defineConfig({
  testDir: "./tests/browser",
  fullyParallel: false,
  use: {
    baseURL: live || `${origin}${pages ? "/simplechess/" : "/"}`,
    screenshot: "only-on-failure",
    launchOptions: process.env.CHROME_PATH
      ? { executablePath: process.env.CHROME_PATH }
      : {},
  },
  webServer: live
    ? undefined
    : {
        command: pages ? "vite preview --port 4176" : "npm run preview",
        url: `${origin}${pages ? "/simplechess/" : "/"}`,
        reuseExistingServer: !process.env.CI,
      },
  projects: [
    { name: "desktop", use: { viewport: { width: 1360, height: 1000 } } },
    {
      name: "phone",
      use: {
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
      },
    },
  ],
});
