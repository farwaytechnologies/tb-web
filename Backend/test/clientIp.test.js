const { test } = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const { clientKey, clientIp } = require('../middleware/clientIp');
const { apiLimiter, authLimiter, adminLimiter } = require('../middleware/security');

test('public Render ingress separates clients; other requests use their peer address', async t => {
  const hostname = 'learn.example.invalid';
  process.env.RENDER = 'true';
  process.env.RENDER_EXTERNAL_HOSTNAME = hostname;
  const req = {
    hostname, socket: { remoteAddress: '::ffff:10.1.2.3' },
    headers: { 'x-forwarded-for': '192.0.2.70', 'cf-ray': 'test', 'cf-connecting-ip': '2001:db8::1' },
  };
  assert.equal(clientIp(req), '2001:db8::1');
  const group = clientKey(req);
  req.headers['cf-connecting-ip'] = '2001:db8::2';
  assert.equal(clientKey(req), group);
  req.headers['cf-connecting-ip'] = 'invalid';
  assert.equal(clientIp(req), '10.1.2.3');
  req.headers['cf-connecting-ip'] = '192.0.2.11';
  assert.equal(clientIp({ ...req, hostname: 'internal' }), '10.1.2.3');
  const app = express();
  app.use((req, res, next) => {
    Object.defineProperty(req, 'hostname', { value: hostname });
    next();
  });
  for (const [path, limiter] of Object.entries({ api: apiLimiter, login: authLimiter, admin: adminLimiter }))
    app.get('/' + path, limiter, (req, res) => res.sendStatus(200));
  const server = app.listen(0, '127.0.0.1');
  t.after(() => server.close());
  await new Promise(resolve => server.once('listening', resolve));
  for (const path of ['api','login','admin']) {
    async function remaining(ip) {
      const r = await fetch(`http://127.0.0.1:${server.address().port}/${path}`, {
        headers: { 'cf-ray': 'test', 'cf-connecting-ip': ip },
      });
      assert.equal(r.status, 200);
      return Number(r.headers.get('ratelimit-remaining'));
    }
    const first = await remaining('192.0.2.11');
    assert.equal(await remaining('192.0.2.11'), first - 1);
    assert.equal(await remaining('192.0.2.12'), first);
  }
  delete process.env.RENDER;
  assert.equal(clientIp(req), '10.1.2.3');
});
