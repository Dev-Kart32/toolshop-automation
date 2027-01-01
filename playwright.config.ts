import { defineConfig, devices } from '@playwright/test';
import { env } from './config/env'; // Validated settings from .env.local, or from GitHub Secrets in CI

// GitHub Actions sets CI=true by itself. On your laptop it is not set.
const isCI = !!process.env.CI;

// Shared by every browser project, so the folder is written only once.
const ui = { testDir: './tests/ui' };

export default defineConfig({
  // ---------- SPEED ----------
  fullyParallel: true, // Run tests inside the same file side by side too, not only different files
  workers: isCI ? 2 : undefined, // Tests running at once. undefined = half your CPU cores

  // ---------- STABILITY ----------
  retries: isCI ? 2 : 0, // Retry failures in CI only, so flaky tests show up on your laptop
  forbidOnly: isCI, // Fail the pipeline if someone left test.only in the code
  timeout: 30_000, // Longest a single test may take, in milliseconds
  expect: {
    timeout: 5_000, // How long expect() keeps retrying before it fails
    toHaveScreenshot: { maxDiffPixelRatio: 0.01 }, // Visual tests: allow 1% of pixels to differ
  },

  // ---------- REPORTING ----------
  reporter: [
    ['list'], // Live results in the terminal
    ['html', { open: 'never' }], // Full report. Open it with: npm run report
    ['junit', { outputFile: 'test-results/junit.xml' }], // For Azure DevOps and other CI tools
    ...(isCI ? [['github'] as const] : []), // Shows failures on the pull request
  ],

  // ---------- DEFAULTS FOR EVERY TEST ----------
  use: {
    baseURL: env.UI_URL, // Lets a test say goto('/') instead of the full address
    testIdAttribute: 'data-test', // getByTestId('email') finds data-test="email", which Toolshop uses
    actionTimeout: 10_000, // Longest wait for one click or fill
    navigationTimeout: 15_000, // Longest wait for a page to load

    // Evidence, kept only when a test fails
    trace: 'retain-on-failure', // Step-by-step replay with page, network and console
    screenshot: 'only-on-failure', // The page at the moment it failed
    video: 'retain-on-failure', // Recording of the whole test
  },

  // ---------- PROJECTS: WHAT RUNS WHERE ----------
  // Every UI test runs once per ui-* project.
  projects: [
    { name: 'ui-chromium', ...ui, use: { ...devices['Desktop Chrome'] } }, // Chrome and Edge engine
    { name: 'ui-firefox', ...ui, use: { ...devices['Desktop Firefox'] } }, // Firefox engine
    { name: 'ui-webkit', ...ui, use: { ...devices['Desktop Safari'] } }, // Safari engine
    { name: 'ui-mobile', ...ui, use: { ...devices['Pixel 7'] } }, // Phone screen size, touch and user agent

    {
      name: 'api', // No device, because API tests never open a browser
      testDir: './tests/api',
      use: {
        baseURL: env.API_URL, // Replaces the UI address for this project
        extraHTTPHeaders: { Accept: 'application/json' }, // Ask for JSON, so errors come back as JSON too
      },
    },
  ],
});