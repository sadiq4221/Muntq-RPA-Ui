import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures/test';
import type { Execution, ScenarioEdge, ScenarioGraph, ScenarioNode } from '../../src/pages/ScenarioPage';

test.skip(!env.user, 'USER_EMAIL / USER_PASSWORD not set');

function node(
  id: string,
  nodeTypeId: string,
  position: number,
  config: Record<string, unknown>,
  { x = position * 344, y = 0, laneKey = 'main' } = {},
): ScenarioNode {
  return {
    id,
    nodeTypeId,
    position,
    x,
    y,
    laneKey,
    note: null,
    name: null,
    config: { onError: 'Stop scenario', ...config },
    credentialId: null,
  };
}

function edge(fromNodeId: string, toNodeId: string, route?: 'true' | 'false'): ScenarioEdge {
  return {
    fromNodeId,
    toNodeId,
    kind: route ? 'ROUTE' : 'MAIN',
    routeLabel: route ?? null,
    routeOrder: route ? (route === 'true' ? 0 : 1) : null,
    conditions: null,
  };
}

/** A Run code step that emits these rows. */
const sampleData = (rows: object[]) => ({
  mode: 'Run Once for All Items',
  language: 'JavaScript',
  jsCode: `return ${JSON.stringify(rows)}.map((json) => ({ json }));`,
});

const setField = (field: string, value: string) => ({
  keep: 'Keep all input fields',
  assignments: [[field, value]],
});

/** Fields refer to the step that produced them, e.g. {{step1.amount}}. */
const rule = (left: string, operator: string, right = '') => ({ left, operator, right });
const all = (...rules: ReturnType<typeof rule>[]) => [{ combinator: 'AND', rules }];

const invoiceRouting: ScenarioGraph = {
  nodes: [
    node('invoices', 'code.run-code', 0, sampleData([
      { invoice: 'INV-1001', amount: 4500 },
      { invoice: 'INV-1002', amount: 18250 },
      { invoice: 'INV-1003', amount: 9800 },
      { invoice: 'INV-1004', amount: 27000 },
      { invoice: 'INV-1005', amount: 1200 },
    ])),
    node('check', 'flow-control.if', 1, {
      conditions: all(rule('{{step1.amount}}', 'is greater than', '10000')),
      routes: [
        { label: 'true', conditions: [] },
        { label: 'false', conditions: [] },
      ],
    }),
    node('review', 'transform.edit-fields', 2, setField('status', 'needs_review'), { y: -100, laneKey: 'true' }),
    node('post', 'transform.edit-fields', 3, setField('status', 'auto_posted'), { x: 688, y: 100, laneKey: 'false' }),
    node('join', 'flow-control.join', 4, {}, { x: 1032 }),
  ],
  edges: [
    edge('invoices', 'check'),
    edge('check', 'review', 'true'),
    edge('check', 'post', 'false'),
    edge('review', 'join'),
    edge('post', 'join'),
  ],
};

const orderValidation: ScenarioGraph = {
  nodes: [
    node('orders', 'code.run-code', 0, sampleData([
      { orderId: 'ORD-1', customer: 'Customer A', quantity: 3 },
      { orderId: 'ORD-2', customer: '', quantity: 5 },
      { orderId: 'ORD-3', customer: 'Customer C', quantity: 0 },
      { orderId: 'ORD-4', customer: 'Customer D', quantity: 12 },
      { orderId: 'ORD-5', customer: 'Customer E', quantity: 1 },
    ])),
    node('valid', 'flow-control.filter', 1, {
      keep: 'Matching items',
      conditions: all(
        rule('{{step1.customer}}', 'is not empty'),
        rule('{{step1.quantity}}', 'is greater than', '0'),
      ),
    }),
    node('mark', 'transform.edit-fields', 2, setField('status', 'validated')),
    node('file', 'transform.convert-to-file', 3, {
      operation: 'Convert to CSV',
      fileName: 'valid-orders',
      columns: [],
      options: [],
      delimiter: 'Comma (,)',
      outputField: 'data',
    }),
  ],
  edges: [edge('orders', 'valid'), edge('valid', 'mark'), edge('mark', 'file')],
};

// Depends on a public dummy API, so an outage there fails this test.
const apiSync: ScenarioGraph = {
  nodes: [
    node('fetch', 'http.api-request', 0, {
      authType: 'None',
      method: 'GET',
      url: 'https://jsonplaceholder.typicode.com/users',
      timeoutSeconds: '30',
      pagination: 'No',
    }),
    node('tag', 'transform.edit-fields', 1, setField('source', 'jsonplaceholder')),
    node('collect', 'transform.aggregate', 2, { mode: 'All item data', into: 'Items' }),
  ],
  edges: [edge('fetch', 'tag'), edge('tag', 'collect')],
};

/** What one step of a finished run returned. */
function outputOf(execution: Execution, nodeKey: string) {
  const step = execution.steps.find((candidate) => candidate.nodeKey === nodeKey);
  expect(step, `step "${nodeKey}" ran`).toBeDefined();
  return step!.output.map((item) => item.json);
}

test.describe('Process runs', () => {
  let createdId: string | undefined;

  // Removes the scenario this test created (and its run history), pass or fail.
  test.afterEach(async ({ scenarioBuilderPage }) => {
    if (!createdId) return;
    await scenarioBuilderPage.delete(createdId);
    createdId = undefined;
  });

  // One at a time, with room to wait out the server's request limit.
  test.describe.configure({ mode: 'default', timeout: 150_000 });

  test.beforeEach(async ({ scenarioBuilderPage, scenarioPage }) => {
    await scenarioPage.waitForRequestBudget();
    await scenarioBuilderPage.gotoList();
    createdId = await scenarioBuilderPage.createBlank();
  });

  test('routes invoices by amount', async ({ scenarioPage }) => {
    await scenarioPage.load(createdId!, `QA-AUTO-invoice-${Date.now()}`, invoiceRouting);
    const execution = await scenarioPage.run();

    expect(execution.status, JSON.stringify(execution.error)).toBe('SUCCESS');
    expect(outputOf(execution, 'review').map((row) => row.invoice)).toEqual(['INV-1002', 'INV-1004']);
    expect(outputOf(execution, 'post').map((row) => row.invoice)).toEqual(['INV-1001', 'INV-1003', 'INV-1005']);
    expect(outputOf(execution, 'join')).toHaveLength(5);
  });

  test('writes only complete orders to a CSV file', async ({ scenarioPage }) => {
    await scenarioPage.load(createdId!, `QA-AUTO-orders-${Date.now()}`, orderValidation);
    const execution = await scenarioPage.run();

    expect(execution.status, JSON.stringify(execution.error)).toBe('SUCCESS');
    expect(outputOf(execution, 'valid').map((row) => row.orderId)).toEqual(['ORD-1', 'ORD-4', 'ORD-5']);
    expect(outputOf(execution, 'file')[0].File).toMatchObject({ Name: 'valid-orders.csv', Rows: 3 });
  });

  test('collects records from a REST API', async ({ scenarioPage }) => {
    await scenarioPage.load(createdId!, `QA-AUTO-api-${Date.now()}`, apiSync);
    const execution = await scenarioPage.run();

    expect(execution.status, JSON.stringify(execution.error)).toBe('SUCCESS');
    const [result] = outputOf(execution, 'collect');
    expect(result.Items).toHaveLength(10);
    expect(result.Items).toContainEqual(expect.objectContaining({ id: 1, source: 'jsonplaceholder' }));
  });

  const errorCases = [
    {
      title: 'reports an error thrown by code',
      step: node('a', 'code.run-code', 0, {
        mode: 'Run Once for All Items',
        language: 'JavaScript',
        jsCode: "throw new Error('failed on purpose');",
      }),
      message: 'failed on purpose',
    },
    {
      title: 'reports a 404 from an API',
      step: node('a', 'http.api-request', 0, {
        authType: 'None',
        method: 'GET',
        url: 'https://jsonplaceholder.typicode.com/nothing-here',
        timeoutSeconds: '30',
        pagination: 'No',
      }),
      message: 'HTTP 404',
    },
  ];

  for (const { title, step, message } of errorCases) {
    test(title, async ({ scenarioPage }) => {
      await scenarioPage.load(createdId!, `QA-AUTO-error-${Date.now()}`, { nodes: [step], edges: [] });
      const execution = await scenarioPage.run();

      expect(execution.status).toBe('FAILED');
      expect(JSON.stringify(execution.error)).toContain(message);
    });
  }

  // Known bug, written for the correct behaviour: Playwright flags this test once it is fixed.
  test('runs Python code', async ({ scenarioPage }) => {
    test.fail(true, 'BUG-01: Python 3 is not installed on the server');

    const step = node('a', 'code.run-code', 0, {
      mode: 'Run Once for All Items',
      language: 'Python',
      pythonCode: "return [{'json': {'ok': True}}]",
    });
    await scenarioPage.load(createdId!, `QA-AUTO-python-${Date.now()}`, { nodes: [step], edges: [] });

    const execution = await scenarioPage.run();

    expect(execution.status, JSON.stringify(execution.error)).toBe('SUCCESS');
  });
});
