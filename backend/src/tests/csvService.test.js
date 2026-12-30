import assert from 'node:assert/strict';
import test from 'node:test';
import { parseCsv } from '../services/csvService.js';

test('parses quoted CSV fields and normalizes column names', () => {
  assert.deepEqual(parseCsv('Name,Email,Department\r\n"Rao, Anu",anu@example.com,CSE\r\n'), [
    { name: 'Rao, Anu', email: 'anu@example.com', department: 'CSE' },
  ]);
});

test('requires a header row with name and email', () => {
  assert.throws(() => parseCsv('name,branch\nAnu,CSE'), /name and email/);
  assert.throws(() => parseCsv('name,email\n"Anu,anu@example.com'), /unclosed/);
});
