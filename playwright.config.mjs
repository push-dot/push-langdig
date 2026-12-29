import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: 'e2e',
  workers: 2,
  fullyParallel: true,
  reporter: 'line',
  use: { baseURL: 'http://127.0.0.1:8798', locale: 'ko-KR' },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } },
    { name: 'webkit', use: { browserName: 'webkit' }, grep: /@webkit/ },
  ],
  webServer: { command: 'npm run build && npx wrangler dev --ip 127.0.0.1 --port 8798', url: 'http://127.0.0.1:8798/', reuseExistingServer: !process.env.CI },
})
