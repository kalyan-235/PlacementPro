import assert from 'node:assert/strict';
import test from 'node:test';
import express from 'express';
import jwt from 'jsonwebtoken';
import { allow } from '../middleware.js';
import { User } from '../models.js';
import apiRoutes from '../routes/api.js';
import authRoutes from '../routes/auth.js';

function runAllow(role, permittedRoles) {
  const result = { nextCalled: false, status: undefined, body: undefined };
  const req = { user: { role } };
  const res = {
    status(code) {
      result.status = code;
      return this;
    },
    json(body) {
      result.body = body;
      return this;
    },
  };

  allow(...permittedRoles)(req, res, () => {
    result.nextCalled = true;
  });
  return result;
}

test('staff roles are allowed only when explicitly listed', () => {
  assert.equal(runAllow('admin', ['admin']).nextCalled, true);
  assert.equal(runAllow('officer', ['admin', 'officer']).nextCalled, true);
  assert.deepEqual(runAllow('student', ['admin', 'officer']), {
    nextCalled: false,
    status: 403,
    body: { message: 'You do not have permission' },
  });
  assert.equal(runAllow('recruiter', ['admin']).status, 403);
});

test('API routes enforce role boundaries after authentication', async () => {
  const previousSecret = process.env.JWT_SECRET;
  const originalFindById = User.findById;
  const testSecret = 'authorization-test-secret';
  process.env.JWT_SECRET = testSecret;
  let role = 'student';
  let tokenVersion = 0;
  User.findById = () => ({
    select: async () => ({
      _id: 'unit-test-user',
      role,
      status: 'active',
      tokenVersion,
      company: null,
    }),
  });

  const app = express();
  app.use(express.json());
  app.use('/api/auth', authRoutes);
  app.use('/api', apiRoutes);
  app.use((error, req, res, next) => res.status(500).json({ message: error.message }));
  const server = app.listen(0);
  try {
    await new Promise(resolve => server.once('listening', resolve));
    const { port } = server.address();
    const missingToken = await fetch(`http://127.0.0.1:${port}/api/auth/me`);
    assert.equal(missingToken.status, 401);
    const staleToken = jwt.sign({ id: 'unit-test-user', tokenVersion: 0 }, testSecret);
    tokenVersion = 1;
    const expiredSession = await fetch(`http://127.0.0.1:${port}/api/auth/me`, {
      headers: { Authorization: `Bearer ${staleToken}` },
    });
    assert.equal(expiredSession.status, 401);
    tokenVersion = 0;

    const cases = [
      ['student', 'GET', '/users', 403],
      ['student', 'POST', '/students/import', 403],
      ['student', 'POST', '/applications/bulk-status', 403],
      ['student', 'POST', '/drives/not-an-id/approve', 403],
      ['recruiter', 'GET', '/users', 403],
      ['recruiter', 'POST', '/students/import', 403],
      ['recruiter', 'POST', '/drives/not-an-id/approve', 403],
      ['student', 'POST', '/branches', 403],
      ['recruiter', 'DELETE', '/branches/not-an-id', 403],
      ['officer', 'POST', '/company/members', 403],
      ['admin', 'POST', '/company/members', 403],
    ];

    for (const [testRole, method, path, expectedStatus] of cases) {
      role = testRole;
      const token = jwt.sign({ id: 'unit-test-user', tokenVersion: 0 }, testSecret);
      const response = await fetch(`http://127.0.0.1:${port}/api${path}`, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: method === 'POST' ? JSON.stringify({}) : undefined,
      });
      assert.equal(response.status, expectedStatus, `${testRole} ${method} ${path}`);
    }
  } finally {
    await new Promise(resolve => server.close(resolve));
    User.findById = originalFindById;
    if (previousSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = previousSecret;
  }
});
