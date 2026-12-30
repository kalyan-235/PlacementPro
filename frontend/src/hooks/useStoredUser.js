import { useEffect, useState } from 'react';

function readStoredUser() {
  try {
    return JSON.parse(localStorage.getItem('pp_user') || 'null');
  } catch {
    localStorage.removeItem('pp_user');
    localStorage.removeItem('pp_token');
    return null;
  }
}

export default function useStoredUser() {
  const [user, setUser] = useState(readStoredUser);

  useEffect(() => {
    const refresh = () => setUser(readStoredUser());
    window.addEventListener('pp:session-change', refresh);
    const timer = window.setInterval(refresh, 1000);
    return () => {
      window.removeEventListener('pp:session-change', refresh);
      window.clearInterval(timer);
    };
  }, []);

  return user;
}
