import { expect, type Page } from '@playwright/test';
import { env } from '../config/env';

export interface ScenarioNode {
  id: string;
  nodeTypeId: string;
  position: number;
  x: number;
  y: number;
  laneKey: string;
  note: null;
  name: null;
  config: Record<string, unknown>;
  credentialId: null;
}

export interface ScenarioEdge {
  fromNodeId: string;
  toNodeId: string;
  kind: 'MAIN' | 'ROUTE';
  routeLabel: string | null;
  routeOrder: number | null;
  conditions: null;
}

export interface ScenarioGraph {
  nodes: ScenarioNode[];
  edges: ScenarioEdge[];
}

export interface OutputItem {
  json: Record<string, unknown>;
}

export interface Execution {
  status: string;
  error: unknown;
  steps: { nodeKey: string; status: string; output: OutputItem[] }[];
}

const api = '/api/api/v1';

/**
 * Loads a prepared graph into a scenario, runs it and reads the result.
 * Creating and deleting the scenario is done with ScenarioBuilderPage.
 */
export class ScenarioPage {
  constructor(readonly page: Page) {}

  /**
   * The server allows a limited number of API requests per minute. Waits for the
   * next window when fewer than `needed` are left.
   */
  async waitForRequestBudget(needed = 60) {
    const response = await this.page.request.get(`${api}/entitlement`);
    const remaining = Number(response.headers()['x-ratelimit-remaining'] ?? Infinity);
    if (response.status() !== 429 && remaining >= needed) return;

    const seconds = Number(response.headers()['x-ratelimit-reset'] ?? response.headers()['retry-after'] ?? 60);
    await this.page.waitForTimeout((seconds + 1) * 1000);
  }

  /** Saves name and steps through the API: drawing branches on the canvas is brittle. */
  async load(id: string, name: string, graph: ScenarioGraph) {
    const headers = { origin: new URL(env.baseURL).origin };

    const renamed = await this.page.request.patch(`${api}/scenarios/${id}`, { headers, data: { name } });
    expect(renamed.ok(), `rename returned ${renamed.status()}`).toBeTruthy();

    const saved = await this.page.request.put(`${api}/scenarios/${id}/graph`, { headers, data: graph });
    expect(saved.ok(), `save returned ${saved.status()}`).toBeTruthy();
    expect((await saved.json()).data.issues, 'problems reported for the saved steps').toEqual([]);

    await this.page.reload();
  }

  /** Presses Run and waits for that execution to finish. */
  async run(): Promise<Execution> {
    const started = this.page.waitForResponse(
      (response) => response.request().method() === 'POST' && response.url().endsWith(`${api}/executions`),
    );
    await this.page.getByRole('button', { name: /^Run( this scenario.*)?$/ }).click();
    const { id } = (await (await started).json()).data;

    let execution!: Execution;
    await expect
      .poll(
        async () => {
          const response = await this.page.request.get(`${api}/executions/${id}`);
          execution = (await response.json()).data;
          return execution.status;
        },
        { message: 'execution did not finish', timeout: 60_000, intervals: [1000, 2000, 3000] },
      )
      .not.toMatch(/QUEUED|RUNNING/);

    return execution;
  }
}
