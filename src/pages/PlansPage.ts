import type { Locator, Page } from '@playwright/test';

/** Plan selection: /signup */
export class PlansPage {
  readonly heading: Locator;
  readonly startTrial: Locator;
  readonly chooseStandard: Locator;
  readonly contactEnterprise: Locator;
  readonly signIn: Locator;

  constructor(readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'Choose how you want to start' });
    this.startTrial = page.getByRole('button', { name: 'Start 15-day trial' });
    this.chooseStandard = page.getByRole('button', { name: 'Choose Standard' });
    this.contactEnterprise = page.getByRole('button', { name: 'Talk to us', exact: true });
    this.signIn = page.getByRole('link', { name: 'Sign in' });
  }

  async goto() {
    await this.page.goto('/signup');
  }
}
