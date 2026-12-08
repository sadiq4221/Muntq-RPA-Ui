import type { Locator } from '@playwright/test';

/**
 * Like locator.fill(), but keeps the value out of the step titles that
 * reporters record. Uses the native setter so React notices the change.
 */
export async function fillSecret(input: Locator, value: string): Promise<void> {
  await input.evaluate((element, secret) => {
    const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
    setValue.call(element, secret);
    element.dispatchEvent(new Event('input', { bubbles: true }));
  }, value);
}
