export function parseCsv(text) {
  if (typeof text !== 'string' || !text.trim()) {
    throw new Error('CSV content is required');
  }
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    if (quoted) {
      if (character === '"' && text[index + 1] === '"') {
        field += '"';
        index += 1;
      } else if (character === '"') {
        quoted = false;
      } else {
        field += character;
      }
    } else if (character === '"' && field.length === 0) {
      quoted = true;
    } else if (character === ',') {
      row.push(field);
      field = '';
    } else if (character === '\n' || character === '\r') {
      if (character === '\r' && text[index + 1] === '\n') index += 1;
      row.push(field);
      field = '';
      if (row.some(value => value.trim())) rows.push(row);
      row = [];
    } else {
      field += character;
    }
  }
  if (quoted) throw new Error('CSV contains an unclosed quoted field');
  row.push(field);
  if (row.some(value => value.trim())) rows.push(row);
  if (rows.length < 2) throw new Error('CSV must include a header and at least one student');

  const headers = rows[0].map(header => header.trim().toLowerCase());
  if (!headers.includes('name') || !headers.includes('email')) {
    throw new Error('CSV must include name and email columns');
  }
  return rows.slice(1).map(values => Object.fromEntries(
    headers.map((header, index) => [header, (values[index] || '').trim()]),
  ));
}
