import { expect, test } from '../../src/fixtures/test';

test.describe('Subscription plans', () => {
  test.beforeEach(async ({ plansPage }) => {
    await plansPage.goto();
  });

  test('offers trial, standard and enterprise @smoke', async ({ plansPage }) => {
    await expect(plansPage.heading).toBeVisible();
    await expect(plansPage.startTrial).toBeEnabled();
    await expect(plansPage.chooseStandard).toBeVisible();
    await expect(plansPage.contactEnterprise).toBeEnabled();
  });

  // TODO: "Choose Standard" is disabled on the live site. Confirm whether that is
  // intended, then assert toBeDisabled() or remove fixme.
  test.fixme('lets a visitor choose Standard', async ({ plansPage }) => {
    await expect(plansPage.chooseStandard).toBeEnabled();
  });

  test('states the trial limits', async ({ page }) => {
    for (const text of ['15 days', '600 runs a month', '3 seats', '1 workspace']) {
      await expect(page.getByText(text, { exact: true })).toBeVisible();
    }
  });

  test('links back to sign in', async ({ page, plansPage }) => {
    await plansPage.signIn.click();
    await expect(page).toHaveURL(/\/login$/);
  });
});
