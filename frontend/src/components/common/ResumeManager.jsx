import React, { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, Download, FileUp } from 'lucide-react';
import api from '../../services/api';
import useStoredUser from '../../hooks/useStoredUser';

export default function ResumeManager() {
  const user = useStoredUser();
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [resumeUrl, setResumeUrl] = useState('');
  const [message, setMessage] = useState('');
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (user?.role !== 'student') return;
    api.get('/dashboard')
      .then(response => setResumeUrl(response.data.profile?.resumeUrl || ''))
      .catch(error => setMessage(error.response?.data?.message || 'Could not load resume profile'));
  }, [user?.id, user?.role]);
  if (user?.role !== 'student') return null;

  async function upload(event) {
    event.preventDefault();
    if (!file) return;
    const data = new FormData();
    data.append('resume', file);
    setBusy(true);
    try {
      const response = await api.post('/files/resumes', data);
      setResumeUrl(response.data.resumeUrl);
      setMessage('Resume uploaded securely.');
      setFile(null);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Resume upload failed');
    } finally {
      setBusy(false);
    }
  }

  async function download() {
    if (!resumeUrl) return;
    try {
      const response = await api.get(resumeUrl, { responseType: 'blob' });
      const url = URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'resume';
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Could not download resume');
    }
  }

  return (
    <div className="resume-tools">
      <button className="student-tools-trigger" onClick={() => setOpen(value => !value)}>
        <FileUp size={16}/> My resume {open ? <ChevronUp size={16}/> : <ChevronDown size={16}/>}
      </button>
      {open && (
        <section className="resume-manager panel">
          {resumeUrl && <button className="ghost" onClick={download}><Download size={15}/> Download current</button>}
          <form onSubmit={upload}>
            <input
              type="file"
              accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              onChange={event => setFile(event.target.files?.[0] || null)}
            />
            <button className="primary" disabled={!file || busy}><FileUp size={15}/>{busy ? 'Uploading…' : 'Upload PDF/DOCX'}</button>
          </form>
          {message && <small>{message}</small>}
        </section>
      )}
    </div>
  );
}
