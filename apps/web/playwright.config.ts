import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './e2e',
  timeout: 60000,
  workers: 1,
  use: { baseURL: process.env.E2E_WEB_URL ?? 'http://localhost:3000' },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1280, height: 860 } } },
    { name: 'phone', use: { viewport: { width: 360, height: 800 } } },
  ],
});
