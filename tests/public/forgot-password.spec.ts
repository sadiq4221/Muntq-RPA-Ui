import { expect, test } from '../../src/fixtures/test';

test.describe('Forgotten password', () => {
  test.beforeEach(async ({ forgotPasswordPage }) => {
    await forgotPasswordPage.goto();
  });

  test('shows the reset request form @smoke', async ({ forgotPasswordPage }) => {
    await expect(forgotPasswordPage.heading).toBeVisible();
    await expect(forgotPasswordPage.email).toBeVisible();
    await expect(forgotPasswordPage.sendLink).toBeVisible();
  });

  test('links back to sign in', async ({ page, forgotPasswordPage }) => {
    await forgotPasswordPage.signIn.click();
    await expect(page).toHaveURL(/\/login$/);
  });
});
