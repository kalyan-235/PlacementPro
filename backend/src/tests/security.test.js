import assert from 'node:assert/strict';
import test from 'node:test';
import { validateJwtSecret } from '../config/security.js';

test('JWT secret is required', () => {
  assert.throws(() => validateJwtSecret(''), /JWT_SECRET must be configured/);
});

test('production JWT secrets must be at least 32 characters', () => {
  assert.throws(() => validateJwtSecret('short-secret', 'production'), /at least 32 characters/);
  assert.equal(validateJwtSecret('a'.repeat(32), 'production'), 'a'.repeat(32));
});
