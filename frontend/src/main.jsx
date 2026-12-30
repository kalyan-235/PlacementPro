import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import RoleGuard from './components/auth/RoleGuard';
import DataExplorer from './components/common/DataExplorer';
import NotificationCenter from './components/common/NotificationCenter';
import OfficerTools from './components/common/OfficerTools';
import RecruiterTools from './components/common/RecruiterTools';
import './style.css';

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <RoleGuard>
      <>
        <App />
        <NotificationCenter />
        <OfficerTools />
        <RecruiterTools />
        <DataExplorer />
      </>
    </RoleGuard>
  </BrowserRouter>,
);