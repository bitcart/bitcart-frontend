import { defineConfig, devices } from "@playwright/test"

const isCI = !!process.env.CI

//! Some headless containers (no GPU, restricted process namespace) crash chromium's
//! zygote/GPU subprocess on launch. Set PLAYWRIGHT_CHROMIUM_NO_ZYGOTE=1 to bypass.
const chromiumArgs = process.env.PLAYWRIGHT_CHROMIUM_NO_ZYGOTE ? ["--no-zygote"] : []

//* https://playwright.dev/docs/test-configuration
export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers: isCI ? 1 : undefined,
  outputDir: "./tests/e2e/test-results",

  reporter: isCI
    ? [["html", { open: "never", outputFolder: "./tests/e2e/playwright-report" }], ["github"]]
    : [["html", { open: "never", outputFolder: "./tests/e2e/playwright-report" }]],

  use: {
    baseURL: "http://localhost:3002",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },

  projects: [
    {
      name: "chromium",

      use: {
        ...devices["Desktop Chrome"],
        launchOptions: { args: chromiumArgs },
      },
    },
  ],

  webServer: {
    command: "pnpm preview",
    url: "http://localhost:3011",
    reuseExistingServer: !isCI,
  },
})
