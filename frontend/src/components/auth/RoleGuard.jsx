import React, { useEffect, useRef, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import api from '../../services/api';

const roleAccess = {
  '/users': ['admin'],
  '/students': ['admin', 'officer', 'recruiter'],
  '/companies': ['admin', 'officer', 'recruiter'],
  '/reports': ['admin', 'officer'],
  '/profile': ['student'],
};

function readStoredUser() {
  if (!localStorage.getItem('pp_token')) {
    localStorage.removeItem('pp_user');
    return null;
  }
  try {
    return JSON.parse(localStorage.getItem('pp_user') || 'null');
  } catch {
    localStorage.removeItem('pp_user');
    localStorage.removeItem('pp_token');
    return null;
  }
}

export default function RoleGuard({ children }) {
  const location = useLocation();
  const [user, setUser] = useState(readStoredUser);
  const [checking, setChecking] = useState(Boolean(localStorage.getItem('pp_token')));
  const [error, setError] = useState('');
  const verifiedToken = useRef(null);

  useEffect(() => {
    let active = true;
    async function verifySession() {
      const token = localStorage.getItem('pp_token');
      if (!token) {
        if (active) {
          verifiedToken.current = null;
          setUser(null);
          setChecking(false);
        }
        return;
      }
      if (verifiedToken.current === token) {
        if (active) setChecking(false);
        return;
      }
      setChecking(true);
      setError('');
      try {
        const { data } = await api.get('/auth/me');
        if (!active) return;
        verifiedToken.current = token;
        localStorage.setItem('pp_user', JSON.stringify(data.user));
        setUser(data.user);
      } catch (requestError) {
        if (!active) return;
        if ([401, 403].includes(requestError.response?.status)) {
          verifiedToken.current = null;
          localStorage.removeItem('pp_token');
          localStorage.removeItem('pp_user');
          setUser(null);
        } else {
          setError('Could not verify your session. Check the API connection and try again.');
        }
      } finally {
        if (active) setChecking(false);
      }
    }
    const refreshSession = () => {
      verifiedToken.current = null;
      verifySession();
    };
    verifySession();
    window.addEventListener('pp:session-change', refreshSession);
    return () => {
      active = false;
      window.removeEventListener('pp:session-change', refreshSession);
    };
  }, [location.pathname]);

  if (checking) return <div className="session-check">Checking your account…</div>;
  if (error) {
    return <div className="session-check">
      <div>{error}<button className="ghost" onClick={() => window.dispatchEvent(new Event('pp:session-change'))}>Retry</button></div>
    </div>;
  }
  const permittedRoles = roleAccess[location.pathname];
  if (user && permittedRoles && !permittedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}
