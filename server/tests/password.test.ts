import assert from 'node:assert/strict';
import test from 'node:test';
import { hashPassword, verifyPassword } from '../utils/password.js';

test('passwords have independent salts and verify only the original input', async () => {
  const password = 'temporary test value';
  const stored = await hashPassword(password);
  assert.notEqual(stored, password);
  assert.notEqual(stored, await hashPassword(password));
  assert.equal(await verifyPassword(password, stored), true);
  assert.equal(await verifyPassword('different', stored), false);
  assert.equal(await verifyPassword(stored, stored), false);
});

test('malformed credentials fail closed', async () => {
  assert.equal(await verifyPassword('password', 'scrypt:invalid'), false);
});
