const { test } = require('node:test');
const assert = require('node:assert/strict');
const { randomBytes } = require('node:crypto');
const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/user');
const Course = require('../models/Course');
const frontendCors = require('../middleware/frontendCors');

test('staging HTTP access policy with isolated model doubles', async t => {
  const origin = 'https://staging.example.invalid';
  process.env.JWT_SECRET = randomBytes(32).toString('hex');
  delete process.env.ADMIN_ACCESS_CODE;
  const password = randomBytes(16).toString('hex');
  const accounts = {
    student: { _id: 'student', role: 'student', bankDetails: {} },
    tutor: { _id: 'tutor', role: 'tutor', name: 'QA Tutor' },
    admin: { _id: 'admin', role: 'admin', password: bcrypt.hashSync(password, 4) },
    banned: { _id: 'banned', role: 'admin', isBanned: true },
    sales: { _id: 'sales', role: 'sales_executive' },
  };
  t.mock.method(User, 'findById', id => Object.assign(Promise.resolve(accounts[id]), {
    select: async () => accounts[id],
  }));
  t.mock.method(User, 'findOne', query => query.email === 'admin@example.invalid' ? accounts.admin : null);
  t.mock.method(User, 'exists', async () => false);
  t.mock.method(User.prototype, 'save', async function () { return this; });
  t.mock.method(User, 'find', filter => ({ select: async () => filter?.referredBy === 'sales' ? [] : [{ name: 'QA' }] }));
  let tutorCount = 1;
  t.mock.method(User, 'countDocuments', async () => tutorCount);
  t.mock.method(Course, 'findOneAndUpdate', async (filter, update) =>
    filter.instructor === 'QA Tutor' && filter._id === 'own' ? update.$set : null);
  const app = express();
  app.use(frontendCors(origin), express.json());
  app.use('/api', require('../api'));
  const server = app.listen(0, '127.0.0.1');
  t.after(() => server.close());
  await new Promise(resolve => server.once('listening', resolve));
  const base = `http://127.0.0.1:${server.address().port}/api`;
  async function request(path, status, id, method = 'GET', body, source = origin) {
    const headers = { Origin: source, 'Content-Type': 'application/json' };
    if (id) headers.Authorization = `Bearer ${jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '1h' })}`;
    const result = await fetch(base + path, { method, headers, body: JSON.stringify(body) });
    assert.equal(result.status, status, `${method} ${path} as ${id || 'guest'} (${result.status})`);
    return result;
  }

  const preflight = await request('/auth/login', 204, null, 'OPTIONS');
  assert.equal(preflight.headers.get('access-control-allow-origin'), origin);
  const beacon = await request('/visitors/end-session', 204, null, 'OPTIONS');
  assert.equal(beacon.headers.get('access-control-allow-credentials'), 'true');
  await request('/auth/login', 403, null, 'OPTIONS', undefined, 'https://other.example.invalid');
  await request('/auth/users', 401);
  await request('/auth/users', 403, 'student');
  await request('/auth/users', 403, 'banned');
  await request('/auth/users', 200, 'admin');
  assert.deepEqual(await (await request('/auth/users', 200, 'sales')).json(), []);
  await request('/auth/bank/student', 200, 'student');
  await request('/auth/bank/tutor', 403, 'student');
  await request('/auth/delete/tutor', 403, 'student', 'DELETE');
  await request('/progress/mark', 403, 'student', 'POST', { userId: 'other' });
  await request('/enrollments', 403, 'tutor');
  await request('/enrollments/tutor/Other', 403, 'tutor');
  await request('/applications', 403, 'student');
  await request('/contact', 401);
  await request('/visitors/stats', 403, 'student');
  await request('/borgcoins/withdraw', 403, 'student', 'POST', { tutorId: 'student' });
  await request('/courses/other', 404, 'tutor', 'PUT', {});
  const edited = await request('/courses/own', 200, 'tutor', 'PUT', { instructor: 'Other' });
  assert.equal((await edited.json()).instructor, 'QA Tutor');
  tutorCount = 2;
  await request('/courses/own', 403, 'tutor', 'PUT', {});
  const signup = { name: 'QA', email: 'qa@example.invalid', password, role: 'admin' };
  await request('/auth/register', 403, null, 'POST', signup);
  process.env.ADMIN_ACCESS_CODE = randomBytes(32).toString('hex');
  await request('/auth/register', 403, null, 'POST', { ...signup, adminCode: 'incorrect' });
  await request('/auth/register', 201, null, 'POST', { ...signup, adminCode: process.env.ADMIN_ACCESS_CODE });
  await request('/auth/register', 201, null, 'POST', { ...signup, role: 'student' });
  await request('/auth/register', 403, 'student', 'POST', { ...signup, role: 'sales_executive' });
  await request('/auth/register', 201, 'admin', 'POST', { ...signup, role: 'sales_executive' });
  const login = { email: 'admin@example.invalid', password };
  await request('/auth/login', 403, null, 'POST', login);
  await request('/auth/login', 200, null, 'POST', { ...login, adminCode: process.env.ADMIN_ACCESS_CODE });
});
