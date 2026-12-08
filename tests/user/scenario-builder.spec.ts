import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures/test';

test.skip(!env.user, 'USER_EMAIL / USER_PASSWORD not set');

test.describe('Scenario builder', () => {
  let createdId: string | undefined;

  // Removes the scenario this test created, whether it passed or failed.
  test.afterEach(async ({ scenarioBuilderPage }) => {
    if (!createdId) return;
    await scenarioBuilderPage.delete(createdId);
    createdId = undefined;
  });

  test('keeps two connected nodes after a reload', async ({ page, scenarioBuilderPage: builder }) => {
    const name = `QA-AUTO-${Date.now()}`;

    await builder.gotoList();
    createdId = await builder.createBlank();
    await builder.name.fill(name);

    await builder.addNode('Data Transformation', 'Edit Fields');
    await expect(builder.nodes).toHaveCount(1);

    await builder.duplicateNode();
    await expect(builder.nodes).toHaveCount(2);
    await expect(builder.connections).toHaveCount(1);

    await builder.save.click();
    await expect(builder.saved).toBeVisible();
    await page.reload();

    await expect(builder.name).toHaveValue(name);
    await expect(builder.nodes).toHaveCount(2);
    await expect(builder.connections).toHaveCount(1);
  });
});
