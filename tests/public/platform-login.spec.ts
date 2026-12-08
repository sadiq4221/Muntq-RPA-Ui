import { expect, test } from '../../src/fixtures/test';
import { fillSecret } from '../../src/utils/fillSecret';

test.describe('Platform sign in', () => {
  test.beforeEach(async ({ platformLoginPage }) => {
    await platformLoginPage.goto();
  });

  test('shows the platform sign in form @smoke', async ({ page, platformLoginPage }) => {
    await expect(page).toHaveTitle('Sign in · MUNTQ Platform');
    await expect(platformLoginPage.heading).toBeVisible();
    await expect(platformLoginPage.signIn).toBeDisabled();
  });

  test('enables sign in once both fields are filled', async ({ platformLoginPage }) => {
    // Retried because input typed before the page hydrates is discarded.
    await expect(async () => {
      await platformLoginPage.email.fill('someone@example.com');
      await fillSecret(platformLoginPage.password, 'placeholder-value');
      await expect(platformLoginPage.signIn).toBeEnabled({ timeout: 1000 });
    }).toPass();
  });

  test('links back to the user portal', async ({ page, platformLoginPage }) => {
    await platformLoginPage.productLink.click();
    await expect(page).toHaveURL(/\/login$/);
    await expect(page).not.toHaveURL(/\/platform\//);
  });
});
