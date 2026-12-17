import { createContext, useContext, useEffect, useState } from 'react';
import { api, getToken, setToken } from './api.js';

const AuthCtx = createContext(null);
export const useAuth = () => useContext(AuthCtx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(!getToken());

  useEffect(() => {
    if (!getToken()) return;
    api('/auth/me').then((d) => setUser(d.user)).catch(() => setToken(null)).finally(() => setReady(true));
  }, []);

  const finish = (d) => { setToken(d.token); setUser(d.user); return d.user; };
  const value = {
    user, ready,
    login: (email, password) => api('/auth/login', { method: 'POST', body: { email, password } }).then(finish),
    register: (name, email, password) => api('/auth/register', { method: 'POST', body: { name, email, password } }).then(finish),
    logout: () => { setToken(null); setUser(null); },
  };
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}
