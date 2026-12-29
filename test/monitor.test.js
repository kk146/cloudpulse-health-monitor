import test from 'node:test';
import assert from 'node:assert/strict';
import { diffEnvKeys, createHealthMonitor } from '../src/monitor.js';

test('diffEnvKeys detects missing keys without touching secret values', () => {
  const diff = diffEnvKeys(['API_URL', 'SENTRY_DSN'], ['API_URL', 'STRIPE_KEY']);
  assert.deepEqual(diff, { missingInProd: ['SENTRY_DSN'], missingInPreview: ['STRIPE_KEY'] });
});

test('opens incident only after consecutive failure threshold', () => {
  const m = createHealthMonitor({ failureThreshold: 2 });
  m.recordProbe({ service: 'web', status: 503, latencyMs: 400 });
  assert.equal(m.getIncidents().length, 0);
  m.recordProbe({ service: 'web', status: 500, latencyMs: 500 });
  assert.equal(m.getIncidents().length, 1);
  m.recordProbe({ service: 'web', status: 200, latencyMs: 90 });
  assert.equal(m.getStatus('web').healthy, true);
});
