import { defineConfig, devices } from '@playwright/test';
import { authFile, env } from './src/config/env';

const chrome = devices['Desktop Chrome'];

// Sign-in runs once per portal. No retries (repeated bad passwords can lock an
// account) and no traces or screenshots (they would capture credentials).
const authSetup = {
  testDir: './tests/auth',
  retries: 0,
  use: { ...chrome, trace: 'off', screenshot: 'off', video: 'off' },
} as const;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['junit', { outputFile: 'test-results/junit.xml' }],
  ],
  expect: { timeout: 10_000 },
  use: {
    baseURL: env.baseURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    { name: 'public', testDir: './tests/public', use: chrome },

    { ...authSetup, name: 'user-setup', testMatch: 'user.setup.ts' },
    {
      name: 'user',
      testDir: './tests/user',
      dependencies: ['user-setup'],
      use: { ...chrome, storageState: env.user ? authFile.user : undefined },
    },

    { ...authSetup, name: 'admin-setup', testMatch: 'admin.setup.ts' },
    {
      name: 'admin',
      testDir: './tests/admin',
      dependencies: ['admin-setup'],
      use: { ...chrome, storageState: env.admin ? authFile.admin : undefined },
    },
  ],
});
