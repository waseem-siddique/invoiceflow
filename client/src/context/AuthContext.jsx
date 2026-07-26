import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('if_token');
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .get('/auth/me')
      .then((res) => setUser(res.data.user))
      .catch(() => localStorage.removeItem('if_token'))
      .finally(() => setLoading(false));
  }, []);

  // Step 1 — returns { otpRequired, message }; the OTP step completes auth
  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    return res.data;
  };

  const register = async (payload) => {
    const res = await api.post('/auth/register', payload);
    return res.data;
  };

  // Step 2 — exchanges the emailed code for a JWT
  const verifyOtp = async (email, code, purpose) => {
    const res = await api.post('/auth/verify-otp', { email, code, purpose });
    localStorage.setItem('if_token', res.data.token);
    setUser(res.data.user);
    return res.data.user;
  };

  const resendOtp = (email, purpose) => api.post('/auth/resend-otp', { email, purpose });

  const logout = () => {
    localStorage.removeItem('if_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, login, register, verifyOtp, resendOtp, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
