import { defineConfig } from '@playwright/test'

const deployed = process.env.TEST_DEPLOYMENT === '1'

export default defineConfig({
  testDir: 'tests',
  testMatch: '**/*.spec.ts',
  timeout: 25000,
  use: {
    baseURL: deployed
      ? 'https://moralesbang.github.io/my-weight-tracker/'
      : 'http://127.0.0.1:4182/my-weight-tracker/',
    channel: 'chromium',
    locale: 'en-US',
    timezoneId: 'America/Bogota',
  },
  projects: [
    {
      name: 'phone',
      use: { viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true },
    },
    { name: 'desktop', use: { viewport: { width: 1280, height: 820 } } },
  ],
  webServer: deployed
    ? undefined
    : {
        command: 'npm run preview -- --port 4182 --strictPort --host 127.0.0.1',
        url: 'http://127.0.0.1:4182/my-weight-tracker/',
      },
})
