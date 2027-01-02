import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/auth/me')
      .then((res) => setUser(res.data.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (email, lozinka) => {
    const res = await api.post('/auth/login', { email, lozinka });
    setUser(res.data.user);
    return res.data.user;
  }, []);

  const register = useCallback(async (ime, email, lozinka) => {
    await api.post('/auth/register', { ime, email, lozinka });
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch (err) {
      // 401 znači da je sesija već istekla, pa je korisnik ionako odjavljen.
      if (err.response?.status !== 401) throw err;
    }
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
