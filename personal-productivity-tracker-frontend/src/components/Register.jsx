import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const Register = () => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const { register, authError, setAuthError } = useAuth();

  const handleRegister = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const success = await register(username, email, password, confirmPassword);
    setSubmitting(false);
    if (success) {
      navigate('/');
    }
  };

  return (
    <div className="page narrow auth-page">
      <div className="auth-header">
        <span className="material-symbols-outlined auth-icon">person_add</span>
        <h1>Create account</h1>
        <p className="muted">Start tracking your productivity today.</p>
      </div>
      {authError && (
        <div className="error">
          <span className="material-symbols-outlined">error</span>
          {authError}
        </div>
      )}
      <form className="task-form" onSubmit={handleRegister}>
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
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => { setAuthError(''); setEmail(e.target.value); }}
            required
            autoComplete="email"
          />
        </label>
        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => { setAuthError(''); setPassword(e.target.value); }}
            required
            autoComplete="new-password"
          />
        </label>
        <label>
          Confirm Password
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => { setAuthError(''); setConfirmPassword(e.target.value); }}
            required
            autoComplete="new-password"
          />
        </label>
        <button type="submit" className="btn-primary" disabled={submitting}>
          <span className="material-symbols-outlined">person_add</span>
          {submitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>
      <p className="muted auth-footer">
        Already have an account? <Link to="/login">Sign in</Link>
      </p>
    </div>
  );
};

export default Register;
