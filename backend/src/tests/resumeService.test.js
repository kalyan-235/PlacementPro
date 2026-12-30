import assert from 'node:assert/strict';
import test from 'node:test';
import { getResumeExtension } from '../services/resumeService.js';

test('accepts a PDF only when the extension, MIME type and signature agree', () => {
  assert.equal(getResumeExtension({
    originalname: 'resume.pdf',
    mimetype: 'application/pdf',
    buffer: Buffer.from('%PDF-1.7'),
  }), '.pdf');
  assert.throws(() => getResumeExtension({
    originalname: 'resume.pdf',
    mimetype: 'application/pdf',
    buffer: Buffer.from('not a PDF'),
  }), /does not match/);
});

test('rejects unsupported or mismatched document types', () => {
  assert.throws(() => getResumeExtension({
    originalname: 'resume.exe',
    mimetype: 'application/octet-stream',
    buffer: Buffer.from('MZ'),
  }), /Only PDF and DOCX/);
});
