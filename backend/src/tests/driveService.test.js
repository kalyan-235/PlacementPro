import assert from 'node:assert/strict';
import test from 'node:test';
import { getDriveUpdate } from '../services/driveService.js';

test('recruiter drive updates cannot reassign the drive or change internal fields', () => {
  assert.deepEqual(getDriveUpdate({
    title: 'Updated role',
    company: 'another-company',
    createdBy: 'another-user',
  }, 'recruiter'), {
    title: 'Updated role',
  });
});

test('admin and officer drive updates may change the company', () => {
  assert.deepEqual(getDriveUpdate({
    title: 'Updated role',
    company: 'company-id',
    createdBy: 'another-user',
  }, 'officer'), {
    title: 'Updated role',
    company: 'company-id',
  });
});
