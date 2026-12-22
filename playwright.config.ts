import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: 'tests',
  testMatch: /.*\.spec\.ts$/,
  workers: 1,
  timeout: 90000,
  use: {
    actionTimeout: 14000,
    baseURL: process.env.BASE_URL || 'http://localhost:3000',
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
    viewport: { width: 1280, height: 900 },
  },
  expect: { timeout: 12000 },
})
