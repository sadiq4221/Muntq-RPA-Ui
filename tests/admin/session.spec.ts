import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures/test';

test.skip(!env.admin, 'ADMIN_EMAIL / ADMIN_PASSWORD not set');

test('saved platform session is accepted @smoke', async ({ page }) => {
  await page.goto('/platform');
  await page.waitForLoadState('networkidle');
  await expect(page).not.toHaveURL(/\/platform\/login/);
});
