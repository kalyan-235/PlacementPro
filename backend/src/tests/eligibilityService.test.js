import assert from 'node:assert/strict';
import test from 'node:test';
import { isEligible } from '../services/eligibilityService.js';

const drive = {
  branches: ['CSE', 'IT'],
  minCGPA: 7,
  maxBacklogs: 1,
  graduationYear: 2026,
};

test('accepts candidates at the eligibility boundaries', () => {
  assert.equal(isEligible({
    branch: 'CSE',
    cgpa: 7,
    activeBacklogs: 1,
    graduationYear: 2026,
  }, drive), true);
});

test('rejects candidates outside branch, CGPA, backlog or graduation criteria', () => {
  assert.equal(isEligible({ branch: 'ECE', cgpa: 8, activeBacklogs: 0, graduationYear: 2026 }, drive), false);
  assert.equal(isEligible({ branch: 'CSE', cgpa: 6.99, activeBacklogs: 0, graduationYear: 2026 }, drive), false);
  assert.equal(isEligible({ branch: 'CSE', cgpa: 8, activeBacklogs: 2, graduationYear: 2026 }, drive), false);
  assert.equal(isEligible({ branch: 'CSE', cgpa: 8, activeBacklogs: 0, graduationYear: 2025 }, drive), false);
});

test('treats empty branch/year restrictions as unrestricted', () => {
  assert.equal(isEligible({ branch: 'ECE', cgpa: 0, activeBacklogs: 0 }, {
    branches: [],
    minCGPA: 0,
    maxBacklogs: 0,
  }), true);
});

test('treats the legacy All Branches option as unrestricted', () => {
  assert.equal(isEligible({
    branch: 'ECE',
    cgpa: 8,
    activeBacklogs: 0,
    graduationYear: 2026,
  }, {
    ...drive,
    branches: ['All Branches'],
  }), true);
});

test('requires all drive skills and matches student skill names case-insensitively', () => {
  const driveWithSkills = { ...drive, skills: ['React', 'TypeScript'] };
  assert.equal(isEligible({
    branch: 'CSE',
    cgpa: 8,
    activeBacklogs: 0,
    graduationYear: 2026,
    skills: ['react', ' TypeScript '],
  }, driveWithSkills), true);
  assert.equal(isEligible({
    branch: 'CSE',
    cgpa: 8,
    activeBacklogs: 0,
    graduationYear: 2026,
    skills: ['React'],
  }, driveWithSkills), false);
});
