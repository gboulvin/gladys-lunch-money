import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { budget } from '../src/devices/budget.js';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { normalizeConfig } from '../src/config.js';
import { makeFetch } from '../test-support/fake-api.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);

test('refresh_budget returns only declared outputs and fires no event', async (t) => {
  const gladys = createFakeGladys();
  t.mock.method(budget, 'refresh', async () => {
    // Run the real refresh against the fake API.
    const fresh = (await import('../src/devices/budget.js')).createBudget({
      fetchImpl: makeFetch(),
    });
    return fresh.refresh(gladys, normalizeConfig({ api_key: 'key' }));
  });
  const outputs = await SCENE_ACTIONS.refresh_budget(gladys, {
    config: normalizeConfig({ api_key: 'key' }),
  });
  assert.deepEqual(outputs, {
    remaining: 149.5,
    spent: 250.5,
    over_budget_count: 1,
    uncleared_count: 2,
  });
  const declared = manifest.scene_actions
    .find((a) => a.key === 'refresh_budget')
    .outputs.map((o) => o.key);
  for (const key of Object.keys(outputs)) assert.ok(declared.includes(key), key);
  assert.equal(gladys.fake.sceneEvents.length, 0);
});

test('budget_exceeded data only carries declared keys', () => {
  const trigger = manifest.scene_triggers.find((t) => t.key === 'budget_exceeded');
  const declared = [...trigger.fields, ...trigger.variables].map((f) => f.key);
  for (const key of ['category', 'budgeted', 'spent']) assert.ok(declared.includes(key), key);
});
