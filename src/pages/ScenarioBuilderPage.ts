import { expect, type Locator, type Page } from '@playwright/test';

/** Scenario list (/<workspace>/scenarios) and the builder it opens. */
export class ScenarioBuilderPage {
  readonly newScenario: Locator;
  readonly dialog: Locator;
  readonly name: Locator;
  readonly addFirstNode: Locator;
  readonly save: Locator;
  readonly saved: Locator;
  readonly nodes: Locator;
  readonly connections: Locator;

  constructor(readonly page: Page) {
    this.newScenario = page.getByRole('button', { name: 'New scenario', exact: true });
    this.dialog = page.getByRole('dialog');
    this.name = page.getByRole('textbox', { name: 'Scenario name' });
    this.addFirstNode = page.getByRole('button', { name: 'Add the first node to this scenario' });
    this.save = page.getByRole('button', { name: 'Save scenario' });
    this.saved = page.getByText('All changes saved');
    this.nodes = page.locator('.react-flow__node');
    this.connections = page.locator('.react-flow__edge');
  }

  async gotoList() {
    // /scenarios redirects to the signed-in workspace.
    await this.page.goto('/scenarios');
    await this.page.waitForURL((url) => /^\/[^/]+\/scenarios$/.test(url.pathname));
  }

  /** Creates an empty scenario from the list and returns its id. */
  async createBlank(): Promise<string> {
    await this.newScenario.click();
    await this.dialog.getByRole('button', { name: /^Blank canvas/ }).click();
    await this.page.waitForURL(/\/scenarios\/[a-z0-9]+$/);
    return new URL(this.page.url()).pathname.split('/').pop()!;
  }

  /** Adds the first node and keeps its default settings. */
  async addNode(app: string, operation: string) {
    await this.addFirstNode.click();
    await this.dialog.getByRole('button', { name: new RegExp(`^${app}`) }).click();
    await this.dialog.getByRole('button', { name: new RegExp(`^${operation}`) }).click();
    await this.dialog.getByRole('button', { name: 'Save node' }).click();
    await expect(this.dialog).toBeHidden();
  }

  /** Duplicating a node also connects the copy after it. */
  async duplicateNode() {
    await this.nodes.first().getByRole('button', { name: 'Duplicate node' }).click();
  }

  /** Deletes only the scenario with this id. */
  async delete(id: string) {
    await this.gotoList();
    const card = this.page
      .getByRole('listitem')
      .filter({ has: this.page.locator(`a[href$="/scenarios/${id}"]`) });
    const deleteButton = card.getByRole('button', { name: 'Delete', exact: true });

    await deleteButton.click();
    await expect(card).toContainText('Delete this scenario and its run history?');
    await deleteButton.click();
    await expect(card).toHaveCount(0);
  }
}
