import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fetchSnapshot, monthRange } from '../src/lunchmoney.js';
import { NOW, makeFetch } from '../test-support/fake-api.js';

test('monthRange gives the first and last day of the month', () => {
  assert.deepEqual(monthRange(NOW), { start: '2026-12-01', end: '2026-12-31' });
  assert.deepEqual(monthRange(new Date('2027-02-15T00:00:00Z')), {
    start: '2027-02-01',
    end: '2027-02-28',
  });
});

test('fetchSnapshot sums the budget, the balances and the uncleared transactions', async () => {
  const fetchImpl = makeFetch();
  const snapshot = await fetchSnapshot('key', { fetchImpl, now: NOW });
  assert.equal(snapshot.currency, 'EUR');
  assert.equal(snapshot.budgeted, 400);
  assert.equal(snapshot.spent, 250.5);
  assert.equal(snapshot.remaining, 149.5);
  assert.deepEqual(snapshot.overBudget, [{ category: 'Fun', budgeted: 100, spent: 130 }]);
  assert.equal(snapshot.netBalance, 800.5, 'a credit account counts negatively');
  assert.equal(snapshot.unclearedCount, 2);
  assert.equal(fetchImpl.calls[0].options.headers.Authorization, 'Bearer key');
});

test('fetchSnapshot fails without leaking the key when the API refuses', async () => {
  await assert.rejects(
    fetchSnapshot('secret-key', { fetchImpl: makeFetch({ '/me': 401 }), now: NOW }),
    (err) => /HTTP 401/.test(err.message) && !err.message.includes('secret-key'),
  );
});

test('fetchSnapshot needs an API key', async () => {
  await assert.rejects(fetchSnapshot('', { fetchImpl: makeFetch(), now: NOW }), /missing/);
});
