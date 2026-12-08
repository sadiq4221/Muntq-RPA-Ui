import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures/test';

test.skip(!env.user, 'USER_EMAIL / USER_PASSWORD not set');

test('saved user session is accepted @smoke', async ({ page }) => {
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await expect(page).not.toHaveURL(/\/login/);
});
