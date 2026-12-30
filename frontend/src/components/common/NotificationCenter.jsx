import React, { useEffect, useState } from 'react';
import { Bell, CheckCheck, Send, X } from 'lucide-react';
import api from '../../services/api';
import useStoredUser from '../../hooks/useStoredUser';

export default function NotificationCenter() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const [error, setError] = useState('');
  const [announcement, setAnnouncement] = useState({ title: '', message: '' });
  const user = useStoredUser();
  const canAnnounce = ['admin', 'officer'].includes(user?.role);

  async function refresh() {
    try {
      const { data } = await api.get('/notifications');
      setItems(data.items || []);
      setUnread(data.unread || 0);
      setError('');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not load notifications');
    }
  }

  useEffect(() => {
    if (!user || !localStorage.getItem('pp_token')) return undefined;
    refresh();
    const timer = window.setInterval(refresh, 30000);
    return () => window.clearInterval(timer);
  }, [user?.id]);

  async function markRead(id) {
    try {
      await api.patch(`/notifications/${id}/read`);
      await refresh();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not update notification');
    }
  }

  async function markAllRead() {
    try {
      await api.patch('/notifications/read-all');
      await refresh();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not update notifications');
    }
  }

  async function sendAnnouncement(event) {
    event.preventDefault();
    try {
      await api.post('/announcements', announcement);
      setAnnouncement({ title: '', message: '' });
      setError('');
      await refresh();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not send announcement');
    }
  }

  if (!user) return null;

  return (
    <div className="notification-center">
      <button className="notification-trigger" onClick={() => setOpen(value => !value)} aria-label="Notifications">
        <Bell size={19}/>
        {unread > 0 && <span className="notification-count">{unread > 99 ? '99+' : unread}</span>}
      </button>
      {open && <section className="notification-panel">
        <header>
          <div><b>Notifications</b><small>{unread} unread</small></div>
          <div className="notification-actions">
            {unread > 0 && <button title="Mark all read" onClick={markAllRead}><CheckCheck size={17}/></button>}
            <button title="Close" onClick={() => setOpen(false)}><X size={18}/></button>
          </div>
        </header>
        {error && <p className="error">{error}</p>}
        <div className="notification-list">
          {items.length ? items.map(item => (
            <button
              className={`notification-item ${item.readAt ? 'read' : 'unread'}`}
              key={item._id}
              onClick={() => !item.readAt && markRead(item._id)}
            >
              <b>{item.title}</b>
              <span>{item.message}</span>
              <small>{new Date(item.createdAt).toLocaleString()}</small>
            </button>
          )) : <p className="notification-empty">You're all caught up.</p>}
        </div>
        {canAnnounce && <form className="announcement-form" onSubmit={sendAnnouncement}>
          <b>Send student announcement</b>
          <input
            value={announcement.title}
            onChange={event => setAnnouncement({ ...announcement, title: event.target.value })}
            placeholder="Announcement title"
            maxLength={160}
            required
          />
          <textarea
            value={announcement.message}
            onChange={event => setAnnouncement({ ...announcement, message: event.target.value })}
            placeholder="Message for all active students"
            maxLength={2000}
            required
          />
          <button className="primary"><Send size={14}/> Send</button>
        </form>}
      </section>}
    </div>
  );
}
