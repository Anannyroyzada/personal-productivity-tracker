import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const { login, authError, setAuthError } = useAuth();

  const handleLogin = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const success = await login(username, password);
    setSubmitting(false);
    if (success) {
      navigate('/');
    }
  };

  return (
    <div className="page narrow auth-page">
      <div className="auth-header">
        <span className="material-symbols-outlined auth-icon">login</span>
        <h1>Welcome back</h1>
        <p className="muted">Sign in to continue to your productivity tracker.</p>
      </div>
      {authError && (
        <div className="error">
          <span className="material-symbols-outlined">error</span>
          {authError}
        </div>
      )}
      <form className="task-form" onSubmit={handleLogin}>
        <label>
          Username
          <input
            type="text"
            value={username}
            onChange={(e) => { setAuthError(''); setUsername(e.target.value); }}
            required
            autoComplete="username"
          />
        </label>
        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => { setAuthError(''); setPassword(e.target.value); }}
            required
            autoComplete="current-password"
          />
        </label>
        <button type="submit" className="btn-primary" disabled={submitting}>
          <span className="material-symbols-outlined">login</span>
          {submitting ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
      <p className="muted auth-footer">
        No account? <Link to="/register">Create one</Link>
      </p>
    </div>
  );
};

export default Login;
