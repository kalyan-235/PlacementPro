const driveFields = [
  'title',
  'description',
  'branches',
  'minCGPA',
  'maxBacklogs',
  'graduationYear',
  'skills',
  'packageLPA',
  'location',
  'deadline',
  'status',
];

export function getDriveUpdate(body, role) {
  const fields = role === 'recruiter'
    ? driveFields.filter(field => field !== 'status')
    : [...driveFields, 'company'];
  return Object.fromEntries(
    Object.entries(body || {}).filter(([key]) => fields.includes(key)),
  );
}
