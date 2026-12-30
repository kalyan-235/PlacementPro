import assert from 'node:assert/strict';
import test from 'node:test';
import { ownsRecruiterDrive, recruiterDriveFilter } from '../services/recruiterScope.js';

test('recruiter drive scope is limited to the account and its linked company', () => {
  const recruiter = { _id: 'recruiter-1', company: 'company-1' };

  assert.deepEqual(recruiterDriveFilter(recruiter), {
    company: 'company-1',
    createdBy: 'recruiter-1',
  });
  assert.equal(ownsRecruiterDrive(recruiter, {
    company: 'company-1',
    createdBy: 'recruiter-1',
  }), true);
  assert.equal(ownsRecruiterDrive(recruiter, {
    company: 'company-1',
    createdBy: 'recruiter-2',
  }), false);
  assert.equal(ownsRecruiterDrive(recruiter, {
    company: 'company-2',
    createdBy: 'recruiter-1',
  }), false);
});
