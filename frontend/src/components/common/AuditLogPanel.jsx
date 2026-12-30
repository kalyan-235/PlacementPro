import React, { useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import api from '../../services/api';
import useStoredUser from '../../hooks/useStoredUser';

export default function AuditLogPanel() {
  const user = useStoredUser();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  useEffect(() => {
    if (open && user?.role === 'admin') {
      api.get('/audit')
        .then(response => setItems(response.data.items || []))
        .catch(requestError => setError(requestError.response?.data?.message || 'Could not load audit history'));
    }
  }, [open, user?.role]);
  if (user?.role !== 'admin') return null;
  return (
    <div className="audit-panel">
      <button className="student-tools-trigger" onClick={() => setOpen(value => !value)}><ShieldCheck size={16}/> Audit log</button>
      {open && <section className="audit-list">
        <b>Recent account and data changes</b>
        {error && <p className="error">{error}</p>}
        {items.map(item => (
          <div key={item._id}>
            <strong>{item.actor?.name || 'Unknown user'} · {item.role}</strong>
            <span>{item.method} {item.resource} · {item.statusCode}</span>
            <small>{new Date(item.createdAt).toLocaleString()}</small>
          </div>
        ))}
        {!items.length && !error && <small>No audit records yet.</small>}
      </section>}
    </div>
  );
}
