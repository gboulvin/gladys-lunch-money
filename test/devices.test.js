import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import {
  DEVICE_BLUEPRINTS,
  buildDiscoveredDevices,
  createPoller,
  findBlueprintByDevice,
} from '../src/devices/index.js';
import {
  BUDGET_EXCEEDED_TRIGGER,
  NEW_UNCLEARED_TRIGGER,
  createBudget,
} from '../src/devices/budget.js';
import { normalizeConfig } from '../src/config.js';
import { makeFetch } from '../test-support/fake-api.js';

const config = normalizeConfig({ api_key: 'key' });

test('Gladys accepts the discovery payload', async () => {
  const gladys = createFakeGladys();
  await gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys, config));
  assert.equal(gladys.fake.discoveredDevices.length, DEVICE_BLUEPRINTS.length);
});

test('every feature carries the columns Gladys needs to create it', () => {
  const gladys = createFakeGladys();
  for (const device of buildDiscoveredDevices(gladys, config)) {
    for (const feature of device.features) {
      const where = `${device.name} / ${feature.name}`;
      assert.ok(feature.name, `${where}: name`);
      assert.ok(Number.isFinite(feature.min), `${where}: min`);
      assert.ok(Number.isFinite(feature.max), `${where}: max`);
      assert.ok(feature.min <= feature.max, `${where}: min <= max`);
      assert.equal(typeof feature.read_only, 'boolean', `${where}: read_only`);
      assert.equal(typeof feature.has_feedback, 'boolean', `${where}: has_feedback`);
    }
  }
});

test('findBlueprintByDevice routes an external_id to its blueprint', () => {
  const gladys = createFakeGladys();
  const [device] = buildDiscoveredDevices(gladys, config);
  assert.equal(findBlueprintByDevice(gladys, device), DEVICE_BLUEPRINTS[0]);
  assert.equal(findBlueprintByDevice(gladys, { external_id: 'nope' }), undefined);
});

test('a poll publishes the four states and the first read fires no event', async () => {
  const gladys = createFakeGladys();
  const budget = createBudget({ fetchImpl: makeFetch() });
  await budget.onPoll(gladys, config);
  assert.equal(gladys.fake.states.length, 4);
  assert.deepEqual(
    gladys.fake.states.map((s) => s.state),
    [400, 250.5, 149.5, 800.5],
  );
  assert.equal(gladys.fake.sceneEvents.length, 0, 'the first read is a baseline');
  assert.deepEqual(gladys.fake.widgetRefreshes, ['budget_overview']);
  assert.ok(budget.getLatest());
});

test('events fire on a transition only, with declared data', async () => {
  const underBudget = makeFetch({
    '/budgets': [
      {
        category_name: 'Fun',
        data: { '2026-12-01': { budget_to_base: 100, spending_to_base: 10 } },
      },
    ],
    '/transactions': { transactions: [] },
  });
  const overBudget = makeFetch();
  let current = underBudget;
  const gladys = createFakeGladys();
  const budget = createBudget({ fetchImpl: (...args) => current(...args) });

  await budget.onPoll(gladys, config); // baseline: nothing over, nothing to review
  current = overBudget;
  await budget.onPoll(gladys, config); // Fun goes over, 2 transactions arrive
  const events = gladys.fake.sceneEvents;
  assert.deepEqual(
    events.map((e) => e.key),
    [BUDGET_EXCEEDED_TRIGGER, NEW_UNCLEARED_TRIGGER],
  );
  assert.deepEqual(events[0].data, { category: 'Fun', budgeted: 100, spent: 130 });
  assert.deepEqual(events[1].data, { count: 2, new_count: 2 });

  await budget.onPoll(gladys, config); // nothing changed: no new event
  assert.equal(gladys.fake.sceneEvents.length, 2);
});

test('refresh publishes states but fires no event', async () => {
  const gladys = createFakeGladys();
  const budget = createBudget({ fetchImpl: makeFetch() });
  const snapshot = await budget.refresh(gladys, config);
  assert.equal(snapshot.remaining, 149.5);
  assert.equal(gladys.fake.states.length, 4);
  assert.equal(gladys.fake.sceneEvents.length, 0);
});

test('the poller reads at the configured interval and retries a failure', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: 0 });
  const gladys = createFakeGladys();
  const calls = [];
  const blueprint = DEVICE_BLUEPRINTS[0];
  t.mock.method(blueprint, 'onPoll', async () => {
    calls.push(Date.now());
    if (calls.length === 1) throw new Error('boom');
  });
  const [device] = buildDiscoveredDevices(gladys, config);
  const poll = createPoller();
  await assert.rejects(poll(gladys, device, config), /boom/);
  assert.equal(await poll(gladys, device, config), true, 'retried at once');
  t.mock.timers.tick(60_000);
  assert.equal(await poll(gladys, device, config), false, 'not due yet');
  t.mock.timers.tick(840_000);
  assert.equal(await poll(gladys, device, config), true, 'due after 15 min');
});

test('test_connection answers in four languages, success and failure', async () => {
  const gladys = createFakeGladys();
  const ok = await createBudget({ fetchImpl: makeFetch() }).actions.test_connection(gladys, {
    config,
  });
  assert.match(ok.en, /Alex/);
  const ko = await createBudget({ fetchImpl: makeFetch({ '/me': 401 }) }).actions.test_connection(
    gladys,
    { config },
  );
  for (const message of [ok, ko]) {
    for (const lang of ['en', 'fr', 'de', 'es']) assert.ok(message[lang], lang);
  }
});
