import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

const decodeUsername = (token) => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const payload = JSON.parse(atob(padded));
    return payload.sub || null;
  } catch (e) {
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(localStorage.getItem('username'));
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('username');
    setToken(storedToken);
    setUser(storedUser || (storedToken ? decodeUsername(storedToken) : null));
    setLoading(false);
  }, []);

  const persistSession = (accessToken, username) => {
    localStorage.setItem('token', accessToken);
    localStorage.setItem('username', username);
    setToken(accessToken);
    setUser(username);
  };

  const readError = async (response) => {
    try {
      const data = await response.json();
      return data.message || 'Request failed';
    } catch (e) {
      return 'Request failed';
    }
  };

  const login = async (username, password) => {
    setAuthError('');
    try {
      const response = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      if (!response.ok) {
        setAuthError(await readError(response));
        return false;
      }

      const data = await response.json();
      const name = data.userDto?.username || username;
      persistSession(data.accessToken, name);
      return true;
    } catch (e) {
      setAuthError('Unable to reach the server. Is the backend running?');
      return false;
    }
  };

  const register = async (username, email, password, confirmPassword) => {
    setAuthError('');
    if (password !== confirmPassword) {
      setAuthError('Passwords do not match');
      return false;
    }

    try {
      const response = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password, confirmPassword }),
      });

      if (!response.ok) {
        setAuthError(await readError(response));
        return false;
      }

      const data = await response.json();
      const name = data.userDto?.username || username;
      persistSession(data.accessToken, name);
      return true;
    } catch (e) {
      setAuthError('Unable to reach the server. Is the backend running?');
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ token, login, register, logout, user, loading, authError, setAuthError }}>
      {children}
    </AuthContext.Provider>
  );
};
