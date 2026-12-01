import { defineConfig } from "@playwright/test";
const executable = process.env.TEST_CHROMIUM_PATH;
export default defineConfig({
  testDir: "tests/browser",
  workers: 1,
  timeout: 180000,
  reporter: "list",
  use: {
    baseURL: "https://127.0.0.1:38445",
    ignoreHTTPSErrors: true,
    trace: "retain-on-failure",
  },
  projects: (executable ? ["chromium"] : ["chromium", "firefox", "webkit"]).map(
    (browserName) => ({
      name: browserName,
      use: {
        browserName,
        ...(browserName === "chromium" && executable
          ? {
              launchOptions: {
                executablePath: executable,
                args: [
                  "--no-sandbox",
                  "--disable-dev-shm-usage",
                  "--disable-gpu",
                ],
              },
            }
          : {}),
      },
    }),
  ),
  webServer: {
    command: "node scripts/browser-host.js",
    url: "https://127.0.0.1:38445/api/health",
    ignoreHTTPSErrors: true,
    timeout: 60000,
  },
});
