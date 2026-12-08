import type { Locator, Page } from '@playwright/test';
import type { Credentials } from '../config/env';
import { fillSecret } from '../utils/fillSecret';

/** User portal sign in: /login */
export class LoginPage {
  readonly email: Locator;
  readonly password: Locator;
  readonly showPassword: Locator;
  readonly signIn: Locator;
  readonly forgotPassword: Locator;
  readonly signUp: Locator;

  constructor(readonly page: Page) {
    this.email = page.getByRole('textbox', { name: 'Email' });
    this.password = page.getByPlaceholder('Input password');
    this.showPassword = page.getByRole('button', { name: 'Show password' });
    this.signIn = page.getByRole('button', { name: 'Sign In' });
    this.forgotPassword = page.getByRole('link', { name: 'Forgotten your password?' });
    this.signUp = page.getByRole('link', { name: 'Sign Up' });
  }

  async goto() {
    await this.page.goto('/login');
  }

  async login({ email, password }: Credentials) {
    await this.email.fill(email);
    await fillSecret(this.password, password);
    await this.signIn.click();
  }
}
