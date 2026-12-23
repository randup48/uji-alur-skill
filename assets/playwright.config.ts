import { defineConfig, devices } from '@playwright/test';

const CI = !!process.env.CI;
const URL_UJI = process.env.URL_UJI ?? 'http://localhost:4200';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: CI,
  retries: CI ? 1 : 0, // lulus di percobaan kedua tetap dilaporkan "flaky": perbaiki, jangan diabaikan
  reporter: CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: URL_UJI,
    locale: 'id-ID',
    timezoneId: 'Asia/Jakarta',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'hp', use: { ...devices['Pixel 7'] } },
  ],
  // URL_UJI diisi → app dianggap sudah jalan di sana
  webServer: process.env.URL_UJI ? undefined : { command: 'npm start', url: URL_UJI, reuseExistingServer: !CI },
});
