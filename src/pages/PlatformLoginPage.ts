import type { Locator, Page } from '@playwright/test';
import type { Credentials } from '../config/env';
import { fillSecret } from '../utils/fillSecret';

/** Platform (admin) sign in: /platform/login */
export class PlatformLoginPage {
  readonly heading: Locator;
  readonly email: Locator;
  readonly password: Locator;
  readonly signIn: Locator;
  readonly productLink: Locator;

  constructor(readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'Sign in to the platform' });
    this.email = page.locator('label').filter({ hasText: 'Email' }).locator('input');
    this.password = page.locator('label').filter({ hasText: 'Password' }).locator('input');
    this.signIn = page.getByRole('button', { name: 'Sign in', exact: true });
    this.productLink = page.getByRole('link', { name: 'the product' });
  }

  async goto() {
    await this.page.goto('/platform/login');
  }

  async login({ email, password }: Credentials) {
    await this.email.fill(email);
    await fillSecret(this.password, password);
    await this.signIn.click();
  }
}
