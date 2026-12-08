import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures/test';

test.describe('User portal sign in', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('shows the sign in form @smoke', async ({ page, loginPage }) => {
    await expect(page).toHaveTitle('Sign in · MUNTQ');
    await expect(loginPage.email).toBeVisible();
    await expect(loginPage.password).toBeVisible();
    await expect(loginPage.signIn).toBeEnabled();
  });

  test('reveals the password on request', async ({ loginPage }) => {
    await expect(loginPage.password).toHaveAttribute('type', 'password');
    // Retried because a click before the page hydrates does nothing.
    await expect(async () => {
      await loginPage.showPassword.click({ timeout: 1000 });
      await expect(loginPage.password).toHaveAttribute('type', 'text', { timeout: 1000 });
    }).toPass();
  });

  test('does not submit an empty form', async ({ page, loginPage }) => {
    await loginPage.signIn.click();
    await expect(loginPage.email).toHaveJSProperty('validity.valueMissing', true);
    await expect(page).toHaveURL(/\/login$/);
  });

  test('links to password reset', async ({ page, loginPage }) => {
    await loginPage.forgotPassword.click();
    await expect(page).toHaveURL(/\/forgot$/);
  });

  test('links to sign up', async ({ page, loginPage }) => {
    await loginPage.signUp.click();
    await expect(page).toHaveURL(/\/signup$/);
  });

  test('rejects unknown credentials', async ({ page, loginPage }) => {
    test.skip(!env.runLiveNegative, 'Set RUN_LIVE_NEGATIVE=1 to submit to the live server');

    const response = page.waitForResponse((r) => r.request().method() === 'POST');
    await loginPage.login({ email: 'nobody@example.com', password: 'not-a-real-password' });

    expect((await response).status()).toBeGreaterThanOrEqual(400);
    await expect(page).toHaveURL(/\/login$/);
  });
});
