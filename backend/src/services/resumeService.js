const allowedTypes = new Map([
  ['.pdf', 'application/pdf'],
  ['.docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
]);

export function getResumeExtension(file) {
  const extension = file.originalname.slice(file.originalname.lastIndexOf('.')).toLowerCase();
  if (allowedTypes.get(extension) !== file.mimetype) {
    throw Object.assign(new Error('Only PDF and DOCX resumes are allowed'), { status: 400 });
  }
  const isPdf = extension === '.pdf' && file.buffer.subarray(0, 5).toString() === '%PDF-';
  const isDocx = extension === '.docx'
    && file.buffer.subarray(0, 4).equals(Buffer.from([0x50, 0x4b, 0x03, 0x04]));
  if (!isPdf && !isDocx) {
    throw Object.assign(new Error('The uploaded file content does not match its type'), { status: 400 });
  }
  return extension;
}
