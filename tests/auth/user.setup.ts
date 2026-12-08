import { authFile, env } from '../../src/config/env';
import { expect, test as setup } from '../../src/fixtures/test';

setup('sign in to the user portal', async ({ page, loginPage }) => {
  setup.skip(!env.user, 'USER_EMAIL / USER_PASSWORD not set');

  await loginPage.goto();
  await loginPage.login(env.user!);
  await expect(page).not.toHaveURL(/\/login/);

  await page.context().storageState({ path: authFile.user });
});
