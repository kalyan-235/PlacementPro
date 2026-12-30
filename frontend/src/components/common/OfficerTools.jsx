import React, { useEffect, useState } from 'react';
import { Check, FileUp, RefreshCw, Upload } from 'lucide-react';
import api from '../../services/api';
import useStoredUser from '../../hooks/useStoredUser';

export default function OfficerTools() {
  const user = useStoredUser();
  const [open, setOpen] = useState(false);
  const [drives, setDrives] = useState([]);
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [message, setMessage] = useState('');
  async function refreshDrives() {
    try {
      const { data } = await api.get('/drives');
      setDrives((data.items || []).filter(drive => drive.status === 'draft'));
    } catch (error) {
      setMessage(error.response?.data?.message || 'Could not load pending drives');
    }
  }

  useEffect(() => {
    if (['admin', 'officer'].includes(user?.role)) refreshDrives();
  }, [user?.id, user?.role]);

  if (!['admin', 'officer'].includes(user?.role)) return null;

  async function approve(drive) {
    try {
      await api.post(`/drives/${drive._id}/approve`);
      setMessage(`Approved ${drive.title}`);
      await refreshDrives();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Could not approve drive');
    }
  }

  async function importStudents(event) {
    event.preventDefault();
    if (!file) return;
    try {
      const csv = await file.text();
      const { data } = await api.post('/students/import', { csv });
      setResult(data);
      setMessage(`Imported ${data.created.length}; ${data.errors.length} rejected`);
      setFile(null);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Student import failed');
    }
  }

  function downloadCredentials() {
    if (!result?.created?.length) return;
    const escapeCell = value => `"${String(value).replaceAll('"', '""')}"`;
    const csv = [
      'Name,Email,Initial password',
      ...result.created.map(row => [row.name, row.email, row.password].map(escapeCell).join(',')),
    ].join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'student-initial-credentials.csv';
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="staff-tools">
      <button className="student-tools-trigger" onClick={() => setOpen(value => !value)}>
        <RefreshCw size={16}/> Placement office
      </button>
      {open && <section className="staff-tools-panel">
        <h3>Placement office tools</h3>
        <div className="staff-tools-heading"><b>Pending drive approvals</b><button onClick={refreshDrives} title="Refresh"><RefreshCw size={15}/></button></div>
        <div className="student-tool-list">
          {drives.map(drive => (
            <div className="student-tool-row" key={drive._id}>
              <span><b>{drive.title}</b><small>{drive.company?.name || 'Company'}</small></span>
              <button title="Approve drive" onClick={() => approve(drive)}><Check size={16}/></button>
            </div>
          ))}
          {!drives.length && <small>No pending drives.</small>}
        </div>
        <form className="announcement-form" onSubmit={importStudents}>
          <b>Import students from CSV</b>
          <small>Required columns: name,email. Optional: branch,department,rollNo,graduationYear,cgpa,activeBacklogs,skills,password.</small>
          <input type="file" accept=".csv,text/csv" onChange={event => setFile(event.target.files?.[0] || null)}/>
          <button className="primary" disabled={!file}><FileUp size={14}/> Import</button>
        </form>
        {result?.created?.length > 0 && <button className="ghost credential-download" onClick={downloadCredentials}><Upload size={14}/> Download initial credentials</button>}
        {result?.errors?.map(error => <small className="error" key={`${error.row}-${error.message}`}>Row {error.row}: {error.message}</small>)}
        {message && <p className="student-tools-message">{message}</p>}
      </section>}
    </div>
  );
}
