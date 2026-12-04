import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, DEFAULT_CONFIG } from '../src/config.js';

test('normalizeConfig returns the defaults when called with no argument', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
});

test('normalizeConfig trims the API key and coerces the interval', () => {
  const config = normalizeConfig({ api_key: '  abc  ', poll_frequency: '600' });
  assert.equal(config.api_key, 'abc');
  assert.equal(config.poll_frequency, 600);
});
