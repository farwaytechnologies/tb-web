import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getConnectionState, request, dismissFailure } from '../src/request.js';

test('slow parallel reads show one status until the last response arrives', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const finish = [];
  t.mock.method(globalThis, 'fetch', () => new Promise(resolve => finish.push(resolve)));
  const a = request('/a'), b = request('/b');
  t.mock.timers.tick(1999);
  assert.equal(getConnectionState(), 'idle');
  t.mock.timers.tick(1);
  finish[0](new Response());
  await a;
  assert.equal(getConnectionState(), 'waiting');
  finish[1](new Response());
  await b;
  assert.equal(getConnectionState(), 'idle');
});

test('temporary read failures recover; authorization and write failures never replay', async t => {
  t.mock.method(globalThis, 'setTimeout', fn => { queueMicrotask(fn); });
  const codes = [502, 503, 504, 200, 401, 403, 429, 502];
  const mock = t.mock.method(globalThis, 'fetch', async () => new Response(null, {status: codes.shift()}));
  for (const status of [200, 401, 403, 429]) assert.equal((await request('/data')).status, status);
  await assert.rejects(request('/submit', {method:'POST'}), /confirm/);
  assert.equal(mock.mock.callCount(), 8);
  assert.equal(getConnectionState(), 'idle');
});

test('network failures stop after four retries and cancellations do not retry', async t => {
  t.mock.method(globalThis, 'setTimeout', fn => { queueMicrotask(fn); });
  const mock = t.mock.method(globalThis, 'fetch', async () => { throw new TypeError('offline'); });
  await assert.rejects(request('/data'), /load data/);
  assert.equal(mock.mock.callCount(), 5);
  assert.equal(getConnectionState(), 'failed');
  dismissFailure();
  await assert.rejects(request('/data', { signal: AbortSignal.abort() }));
  assert.equal(mock.mock.callCount(), 6);
  assert.equal(getConnectionState(), 'idle');
});

test('inline readiness can retry longer without raising a global error or replaying a write', async t => {
  dismissFailure();
  t.mock.method(globalThis, 'setTimeout', fn => queueMicrotask(fn));
  const mock = t.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 502 }));
  const policy = { inlineStatus: true, retryDelays: [2, 5, 10, 15, 12] };
  await assert.rejects(request('/stats', {}, policy), /load data/);
  assert.equal(mock.mock.callCount(), 6);
  assert.equal(getConnectionState(), 'idle');
  await assert.rejects(request('/login', { method: 'POST' }, policy), /confirm/);
  assert.equal(mock.mock.callCount(), 7);
});
