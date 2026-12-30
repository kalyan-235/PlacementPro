import assert from 'node:assert/strict';
import test from 'node:test';
import { Result } from '../models.js';
import { ensureApplicationResults, syncApplicationResult } from '../services/resultService.js';

test('final application statuses create or update a result', async () => {
  const original = Result.findOneAndUpdate;
  const calls = [];
  Result.findOneAndUpdate = async (...args) => calls.push(args);
  try {
    await syncApplicationResult({ _id: 'application-1', status: 'selected' });
    await syncApplicationResult({ _id: 'application-2', status: 'rejected' });
    assert.deepEqual(calls.map(([filter, update, options]) => ({
      filter,
      outcome: update.$set.outcome,
      upsert: options.upsert,
    })), [
      { filter: { application: 'application-1' }, outcome: 'selected', upsert: true },
      { filter: { application: 'application-2' }, outcome: 'rejected', upsert: true },
    ]);
  } finally {
    Result.findOneAndUpdate = original;
  }
});

test('non-final application statuses remove any prior result', async () => {
  const original = Result.deleteOne;
  const calls = [];
  Result.deleteOne = async filter => calls.push(filter);
  try {
    await syncApplicationResult({ _id: 'application-1', status: 'interview' });
    assert.deepEqual(calls, [{ application: 'application-1' }]);
  } finally {
    Result.deleteOne = original;
  }
});

test('legacy final applications receive a result only when one is missing', async () => {
  const originalFind = Result.find;
  const originalBulkWrite = Result.bulkWrite;
  const writes = [];
  Result.find = () => ({ distinct: async () => ['application-1'] });
  Result.bulkWrite = async operations => writes.push(...operations);
  try {
    await ensureApplicationResults([
      { _id: 'application-1', status: 'rejected' },
      { _id: 'application-2', status: 'selected' },
      { _id: 'application-3', status: 'interview' },
    ]);
    assert.deepEqual(writes, [{
      updateOne: {
        filter: { application: 'application-2' },
        update: { $setOnInsert: { application: 'application-2', outcome: 'selected' } },
        upsert: true,
      },
    }]);
  } finally {
    Result.find = originalFind;
    Result.bulkWrite = originalBulkWrite;
  }
});
