import { test as base } from '@playwright/test';
import { ForgotPasswordPage } from '../pages/ForgotPasswordPage';
import { LoginPage } from '../pages/LoginPage';
import { PlansPage } from '../pages/PlansPage';
import { PlatformLoginPage } from '../pages/PlatformLoginPage';
import { ScenarioBuilderPage } from '../pages/ScenarioBuilderPage';
import { ScenarioPage } from '../pages/ScenarioPage';

interface Pages {
  scenarioBuilderPage: ScenarioBuilderPage;
  scenarioPage: ScenarioPage;
  loginPage: LoginPage;
  platformLoginPage: PlatformLoginPage;
  plansPage: PlansPage;
  forgotPasswordPage: ForgotPasswordPage;
}

export const test = base.extend<Pages>({
  scenarioBuilderPage: async ({ page }, use) => use(new ScenarioBuilderPage(page)),
  scenarioPage: async ({ page }, use) => use(new ScenarioPage(page)),
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  platformLoginPage: async ({ page }, use) => use(new PlatformLoginPage(page)),
  plansPage: async ({ page }, use) => use(new PlansPage(page)),
  forgotPasswordPage: async ({ page }, use) => use(new ForgotPasswordPage(page)),
});

export { expect } from '@playwright/test';
