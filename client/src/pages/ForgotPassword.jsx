import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function requestReset(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const data = await api.post('/api/auth/forgot-password', { email });
      setMessage(`${data.message}. Check the server console for the reset token in development.`);
    } catch (err) {
      setError(err.message);
    }
  }

  async function resetPassword(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      await api.post('/api/auth/reset-password', { token, password });
      setMessage('Password updated. You can log in now.');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="grid-2" style={{ marginTop: '2rem' }}>
      <div className="panel">
        <h2>Request reset</h2>
        <form className="stack" onSubmit={requestReset}>
          <label>
            Email
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <button className="btn">Send reset token</button>
        </form>
      </div>
      <div className="panel">
        <h2>Set new password</h2>
        <form className="stack" onSubmit={resetPassword}>
          <label>
            Reset token
            <input value={token} onChange={(e) => setToken(e.target.value)} required />
          </label>
          <label>
            New password
            <input
              type="password"
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>
          <button className="btn">Update password</button>
        </form>
      </div>
      {message && <div className="success">{message}</div>}
      {error && <div className="error">{error}</div>}
      <p>
        <Link to="/login">Back to log in</Link>
      </p>
    </div>
  );
}
