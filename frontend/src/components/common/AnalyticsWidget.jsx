import React, { useEffect, useState } from 'react';
import { ChartNoAxesCombined } from 'lucide-react';
import api from '../../services/api';
import useStoredUser from '../../hooks/useStoredUser';

export default function AnalyticsWidget() {
  const user = useStoredUser();
  const [open, setOpen] = useState(false);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    if (open && user) {
      api.get('/analytics')
        .then(response => setData(response.data))
        .catch(requestError => setError(requestError.response?.data?.message || 'Could not load analytics'));
    }
  }, [open, user?.id, user?.role]);
  if (!user) return null;
  return (
    <div className="analytics-widget">
      <button className="student-tools-trigger" onClick={() => setOpen(value => !value)}><ChartNoAxesCombined size={16}/> Live insights</button>
      {open && <section className="analytics-panel">
        <h3>{user.role[0].toUpperCase() + user.role.slice(1)} insights</h3>
        {error && <p className="error">{error}</p>}
        <div className="analytics-totals">
          {Object.entries(data?.totals || {}).map(([label, value]) => (
            <div key={label}><small>{label.replaceAll(/([A-Z])/g, ' $1')}</small><b>{value}</b></div>
          ))}
        </div>
        <h4>Application pipeline</h4>
        {(data?.pipeline || []).map(item => (
          <div className="pipeline-row" key={item._id}>
            <span>{item._id}</span><div><i style={{ width: `${Math.min(item.count * 8, 100)}%` }}/></div><b>{item.count}</b>
          </div>
        ))}
        {data?.departments?.map(item => (
          <div className="pipeline-row" key={item._id || 'unspecified'}>
            <span>{item._id || 'Unspecified'}</span><div><i style={{ width: `${item.students ? Math.round(item.placed / item.students * 100) : 0}%` }}/></div><b>{item.placed}/{item.students}</b>
          </div>
        ))}
      </section>}
    </div>
  );
}
