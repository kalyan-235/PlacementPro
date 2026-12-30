import React, { useState } from 'react';
import { Download, Search } from 'lucide-react';
import api from '../../services/api';
import useStoredUser from '../../hooks/useStoredUser';

export default function DataExplorer() {
  const user = useStoredUser();
  const [open, setOpen] = useState(false);
  const [type, setType] = useState('drives');
  const [query, setQuery] = useState('');
  const [result, setResult] = useState({ items: [], total: 0, page: 1, pages: 0 });
  const [error, setError] = useState('');
  if (!user) return null;

  const canSearchStudents = ['admin', 'officer', 'recruiter'].includes(user.role);
  const types = canSearchStudents ? ['drives', 'students', 'applications'] : ['drives', 'applications'];

  async function search(event, nextPage = 1) {
    if (event) event.preventDefault();
    try {
      const { data } = await api.get('/search', { params: { type, q: query, page: nextPage } });
      setResult(data);
      setError('');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Search failed');
    }
  }

  async function exportCsv() {
    try {
      const response = await api.get(`/exports/${type}`, { responseType: 'blob' });
      const url = URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${type}.csv`;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setError('');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Export failed');
    }
  }

  function itemLabel(item) {
    if (type === 'drives') return `${item.title} · ${item.company?.name || ''}`;
    if (type === 'students') return `${item.user?.name || ''} · ${item.user?.email || ''} · ${item.branch || ''}`;
    return `${item.student?.user?.name || ''} · ${item.drive?.title || ''} · ${item.status}`;
  }

  return (
    <div className="data-explorer">
      <button className="student-tools-trigger" onClick={() => setOpen(value => !value)}><Search size={16}/> Search & export</button>
      {open && <section className="data-explorer-panel">
        <form className="data-search-form" onSubmit={search}>
          <select value={type} onChange={event => setType(event.target.value)}>
            {types.map(value => <option key={value} value={value}>{value}</option>)}
          </select>
          <input value={query} onChange={event => setQuery(event.target.value)} placeholder="Name, drive or location"/>
          <button className="primary"><Search size={14}/></button>
          <button className="ghost" type="button" onClick={exportCsv}><Download size={14}/> CSV</button>
        </form>
        {error && <p className="error">{error}</p>}
        <small>{result.total} result(s)</small>
        <div className="data-search-results">
          {result.items.map((item, index) => <div key={item._id || index}>{itemLabel(item)}</div>)}
          {!result.items.length && <p>No results. Search to find records.</p>}
        </div>
        <footer>
          <button className="ghost" disabled={result.page <= 1} onClick={() => search(null, result.page - 1)}>Previous</button>
          <small>Page {result.page} of {result.pages || 1}</small>
          <button className="ghost" disabled={result.page >= result.pages} onClick={() => search(null, result.page + 1)}>Next</button>
        </footer>
      </section>}
    </div>
  );
}
