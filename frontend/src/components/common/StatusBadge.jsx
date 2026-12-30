import React from 'react';
export default function StatusBadge({value}){return <span className={`status status-${String(value||'unknown').toLowerCase().replaceAll('_','-')}`}>{value||'Unknown'}</span>}
