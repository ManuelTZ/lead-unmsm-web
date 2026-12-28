import { defineConfig, devices } from '@playwright/test';

const desktop = devices['Desktop Chrome'];
const mobile = devices['Pixel 7'];
const fixture = { testDir: './tests/e2e-fixture' };
const fixtureURL = 'http://127.0.0.1:4322';
const server = (command: string, url: string) => ({
  command,
  url,
  reuseExistingServer: !process.env.CI,
  timeout: 120_000,
});

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: 'http://127.0.0.1:4321',
    trace: 'on-first-retry',
    // Permite usar un navegador instalado, por ejemplo PLAYWRIGHT_CHANNEL=chrome.
    channel: process.env.PLAYWRIGHT_CHANNEL,
  },
  projects: [
    { name: 'chromium-desktop', use: desktop },
    { name: 'chromium-mobile', use: mobile },
    { ...fixture, name: 'fixture-desktop', use: { ...desktop, baseURL: fixtureURL } },
    { ...fixture, name: 'fixture-mobile', use: { ...mobile, baseURL: fixtureURL } },
  ],
  // Astro admite un solo servidor por proyecto salvo con --ignore-lock.
  webServer: [
    server(
      'npm run preview -- --host 127.0.0.1 --port 4321 --ignore-lock',
      'http://127.0.0.1:4321',
    ),
    server('npm run preview:fixture -- --host 127.0.0.1 --port 4322 --ignore-lock', fixtureURL),
  ],
});
