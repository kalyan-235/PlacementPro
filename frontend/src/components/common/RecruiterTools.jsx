import React, { useEffect, useMemo, useState } from 'react';
import { BriefcaseBusiness, CheckSquare, Download, UserPlus } from 'lucide-react';
import api from '../../services/api';
import useStoredUser from '../../hooks/useStoredUser';

export default function RecruiterTools() {
  const user = useStoredUser();
  const [open, setOpen] = useState(false);
  const [applications, setApplications] = useState([]);
  const [selected, setSelected] = useState([]);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('shortlisted');
  const [member, setMember] = useState({ name: '', email: '', password: '' });
  const [message, setMessage] = useState('');
  async function refresh() {
    try {
      const { data } = await api.get('/applications');
      setApplications(data.items || []);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Could not load applicants');
    }
  }

  useEffect(() => {
    if (user?.role === 'recruiter') refresh();
  }, [user?.id, user?.role]);

  if (user?.role !== 'recruiter') return null;

  const filtered = useMemo(() => applications.filter(application => {
    const text = `${application.student?.user?.name || ''} ${application.drive?.title || ''}`.toLowerCase();
    return text.includes(query.trim().toLowerCase());
  }), [applications, query]);

  function toggle(id) {
    setSelected(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id]);
  }

  async function updateSelected() {
    try {
      const { data } = await api.post('/applications/bulk-status', { ids: selected, status });
      setSelected([]);
      setMessage(`Updated ${data.updated} applications`);
      await refresh();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Bulk update failed');
    }
  }

  async function addMember(event) {
    event.preventDefault();
    try {
      await api.post('/company/members', member);
      setMember({ name: '', email: '', password: '' });
      setMessage('Company recruiter account created');
    } catch (error) {
      setMessage(error.response?.data?.message || 'Could not create company account');
    }
  }

  async function downloadResume(application) {
    if (!application.resumeUrl?.startsWith('/files/resumes/')) return;
    try {
      const response = await api.get(application.resumeUrl, { responseType: 'blob' });
      const url = URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'applicant-resume';
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Could not download resume');
    }
  }

  return (
    <div className="staff-tools recruiter-tools">
      <button className="student-tools-trigger" onClick={() => setOpen(value => !value)}>
        <BriefcaseBusiness size={16}/> Recruiter tools
      </button>
      {open && <section className="staff-tools-panel">
        <h3>Company recruitment</h3>
        <input className="recruiter-search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search your applicants"/>
        <label className="bulk-label"><input type="checkbox" checked={filtered.length > 0 && filtered.every(item => selected.includes(item._id))} onChange={event => setSelected(event.target.checked ? filtered.map(item => item._id) : [])}/> Select visible applicants</label>
        <div className="student-tool-list">
          {filtered.slice(0, 50).map(application => (
            <label className="student-tool-row recruiter-app" key={application._id}>
              <input type="checkbox" checked={selected.includes(application._id)} onChange={() => toggle(application._id)}/>
              <span><b>{application.student?.user?.name || 'Applicant'}</b><small>{application.drive?.title} · {application.status}</small></span>
              {application.resumeUrl?.startsWith('/files/resumes/') && <button type="button" title="Download resume" onClick={() => downloadResume(application)}><Download size={15}/></button>}
            </label>
          ))}
        </div>
        <div className="bulk-action">
          <select value={status} onChange={event => setStatus(event.target.value)}>
            {['under_review', 'shortlisted', 'interview', 'selected', 'rejected', 'on_hold'].map(value => <option key={value}>{value}</option>)}
          </select>
          <button className="primary" disabled={!selected.length} onClick={updateSelected}><CheckSquare size={14}/> Update {selected.length}</button>
        </div>
        <form className="announcement-form" onSubmit={addMember}>
          <b><UserPlus size={14}/> Add company recruiter</b>
          <input placeholder="Full name" value={member.name} onChange={event => setMember({ ...member, name: event.target.value })} required/>
          <input type="email" placeholder="Email" value={member.email} onChange={event => setMember({ ...member, email: event.target.value })} required/>
          <input type="password" placeholder="Initial password (8+ chars)" minLength={8} value={member.password} onChange={event => setMember({ ...member, password: event.target.value })} required/>
          <button className="primary">Create account</button>
        </form>
        {message && <p className="student-tools-message">{message}</p>}
      </section>}
    </div>
  );
}
