import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { buildDiscoveredDevices } from '../src/devices/index.js';
import { BUDGET_WIDGET, budget } from '../src/devices/budget.js';
import { WIDGETS, refreshWidgets } from '../src/widgets.js';
import { normalizeConfig } from '../src/config.js';
import { makeFetch } from '../test-support/fake-api.js';

const gladys = createFakeGladys();
const config = normalizeConfig({ api_key: 'key' });
const widget = WIDGETS[BUDGET_WIDGET];
const getContent = () =>
  widget.get(gladys, { settings: {}, language: 'en', units: 'metric', config });

test('the content is valid before the first sync', async () => {
  assert.deepEqual(validateWidgetContent(await getContent()), []);
});

test('the live tiles reference published features', async () => {
  const featureIds = new Set(
    buildDiscoveredDevices(gladys, config).flatMap((d) => d.features.map((f) => f.external_id)),
  );
  const tiles = (await getContent()).components.filter((c) => c.device_feature);
  assert.ok(tiles.length > 0);
  for (const tile of tiles) assert.ok(featureIds.has(tile.device_feature));
});

test('the refresh button reads Lunch Money and answers a short toast', async (t) => {
  t.mock.method(budget, 'refresh', async (g, c) =>
    (await import('../src/devices/budget.js'))
      .createBudget({ fetchImpl: makeFetch() })
      .refresh(g, c),
  );
  const buttons = (await getContent()).components.filter((c) => c.type === 'button');
  for (const { action } of buttons) {
    const message = await widget.action(gladys, { actionKey: action.key, params: {}, config });
    assert.ok(message.en && message.en.length <= 200);
    assert.match(message.en, /149\.5/);
  }
});

test('an unknown widget action fails', async () => {
  await assert.rejects(widget.action(gladys, { actionKey: 'x', params: {}, config }), /Unknown/);
});

test('refreshWidgets nudges every widget', () => {
  const fresh = createFakeGladys();
  refreshWidgets(fresh);
  assert.deepEqual(fresh.fake.widgetRefreshes, Object.keys(WIDGETS));
});
