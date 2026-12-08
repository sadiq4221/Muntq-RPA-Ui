import type { Locator, Page } from '@playwright/test';

/** Password reset request: /forgot */
export class ForgotPasswordPage {
  readonly heading: Locator;
  readonly email: Locator;
  readonly sendLink: Locator;
  readonly signIn: Locator;

  constructor(readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'Forgotten your password?' });
    this.email = page.getByRole('textbox', { name: 'Email' });
    this.sendLink = page.getByRole('button', { name: 'Send me a link' });
    this.signIn = page.getByRole('link', { name: 'Sign in' });
  }

  async goto() {
    await this.page.goto('/forgot');
  }
}
