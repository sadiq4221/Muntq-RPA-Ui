import { authFile, env } from '../../src/config/env';
import { expect, test as setup } from '../../src/fixtures/test';

setup('sign in to the platform portal', async ({ page, platformLoginPage }) => {
  setup.skip(!env.admin, 'ADMIN_EMAIL / ADMIN_PASSWORD not set');

  await platformLoginPage.goto();
  await platformLoginPage.login(env.admin!);
  await expect(page).not.toHaveURL(/\/platform\/login/);

  await page.context().storageState({ path: authFile.admin });
});
