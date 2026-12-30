import React, { useEffect, useMemo, useState } from 'react';
import { Bookmark, CalendarDays, ChevronDown, ChevronUp, Search, Undo2 } from 'lucide-react';
import api from '../../services/api';
import useStoredUser from '../../hooks/useStoredUser';

export default function StudentWorkspaceTools() {
  const [open, setOpen] = useState(false);
  const [drives, setDrives] = useState([]);
  const [saved, setSaved] = useState([]);
  const [applications, setApplications] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [query, setQuery] = useState('');
  const [message, setMessage] = useState('');
  const user = useStoredUser();

  async function refresh() {
    try {
      const [driveResponse, savedResponse, applicationResponse, interviewResponse] = await Promise.all([
        api.get('/drives'),
        api.get('/saved-drives'),
        api.get('/applications'),
        api.get('/interviews'),
      ]);
      setDrives(driveResponse.data.items || []);
      setSaved(savedResponse.data.items || []);
      setApplications(applicationResponse.data.items || []);
      setInterviews(interviewResponse.data.items || []);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Could not load student workspace tools');
    }
  }

  useEffect(() => {
    if (user?.role === 'student') refresh();
  }, [user?.id, user?.role]);

  const savedIds = useMemo(
    () => new Set(saved.map(item => String(item.drive?._id || item.drive))),
    [saved],
  );
  const filteredDrives = drives.filter(drive => {
    const text = `${drive.title} ${drive.company?.name || ''}`.toLowerCase();
    return text.includes(query.trim().toLowerCase());
  });
  const upcoming = interviews
    .filter(item => new Date(item.date) >= new Date())
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 5);

  async function toggleSaved(drive) {
    try {
      if (savedIds.has(String(drive._id))) {
        await api.delete(`/saved-drives/${drive._id}`);
      } else {
        await api.post(`/saved-drives/${drive._id}`);
      }
      await refresh();
      setMessage('');
    } catch (error) {
      setMessage(error.response?.data?.message || 'Could not update saved drive');
    }
  }

  async function withdraw(application) {
    if (!window.confirm(`Withdraw your application to ${application.drive?.title || 'this drive'}?`)) return;
    try {
      await api.patch(`/applications/${application._id}/withdraw`);
      await refresh();
      setMessage('Application withdrawn');
    } catch (error) {
      setMessage(error.response?.data?.message || 'Could not withdraw application');
    }
  }

  if (user?.role !== 'student') return null;

  return (
    <div className="student-tools">
      <button className="student-tools-trigger" onClick={() => setOpen(value => !value)}>
        <CalendarDays size={17}/> Student tools {open ? <ChevronUp size={16}/> : <ChevronDown size={16}/>}
      </button>
      {open && <section className="student-tools-panel">
        <h3>Placement workspace</h3>
        <label className="student-search"><Search size={15}/><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search open drives"/></label>
        <h4>Open drives</h4>
        <div className="student-tool-list">
          {filteredDrives.slice(0, 8).map(drive => (
            <div className="student-tool-row" key={drive._id}>
              <span><b>{drive.title}</b><small>{drive.company?.name || 'Company'}</small></span>
              <button title={savedIds.has(String(drive._id)) ? 'Remove saved drive' : 'Save drive'} onClick={() => toggleSaved(drive)}>
                <Bookmark size={16} fill={savedIds.has(String(drive._id)) ? 'currentColor' : 'none'}/>
              </button>
            </div>
          ))}
          {!filteredDrives.length && <small>No matching open drives.</small>}
        </div>
        <h4>Upcoming interviews</h4>
        <div className="student-tool-list">
          {upcoming.length ? upcoming.map(item => (
            <div className="student-tool-row" key={item._id}>
              <span><b>{item.round}</b><small>{new Date(item.date).toLocaleString()}</small></span>
            </div>
          )) : <small>No upcoming interviews.</small>}
        </div>
        <h4>My applications</h4>
        <div className="student-tool-list">
          {applications.map(application => (
            <div className="student-tool-row" key={application._id}>
              <span><b>{application.drive?.title || 'Application'}</b><small>{application.status}</small></span>
              {!['selected', 'rejected', 'withdrawn'].includes(application.status) && (
                <button title="Withdraw application" onClick={() => withdraw(application)}><Undo2 size={16}/></button>
              )}
            </div>
          ))}
          {!applications.length && <small>No applications yet.</small>}
        </div>
        {message && <p className="student-tools-message">{message}</p>}
      </section>}
    </div>
  );
}
