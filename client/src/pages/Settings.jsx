import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth';
import { useConfirm } from '../confirm';

export default function Settings() {
  const { user, setUser, logout } = useAuth();
  const confirm = useConfirm();
  const navigate = useNavigate();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [prefs, setPrefs] = useState({
    taskAssigned: true,
    dueSoon: true,
    meetingUpdates: true,
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/api/notifications/prefs')
      .then((data) => setPrefs(data.prefs))
      .catch((err) => setError(err.message));
  }, []);

  async function saveProfile(e) {
    e.preventDefault();
    setError('');
    try {
      const data = await api.patch('/api/auth/me', { name, email });
      setUser(data.user);
      setMessage('Profile updated');
    } catch (err) {
      setError(err.message);
    }
  }

  async function savePrefs(e) {
    e.preventDefault();
    setError('');
    try {
      const data = await api.put('/api/notifications/prefs', prefs);
      setPrefs(data.prefs);
      setMessage('Notification preferences saved');
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteAccount() {
    const ok = await confirm({
      title: 'Delete your account?',
      message: 'Delete your account and all your data? This cannot be undone.',
      confirmLabel: 'Delete account',
    });
    if (!ok) return;
    await api.delete('/api/auth/me');
    await logout();
    navigate('/');
  }

  return (
    <div>
      <div className="section-head">
        <div>
          <h1>Settings</h1>
          <p>Manage your profile, notifications and account.</p>
        </div>
      </div>

      {message && <div className="success">{message}</div>}
      {error && <div className="error">{error}</div>}

      <div className="panel">
        <h2>Profile</h2>
        <form className="stack" onSubmit={saveProfile}>
          <label>
            Name
            <input value={name} onChange={(e) => setName(e.target.value)} required />
          </label>
          <label>
            Email
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <button className="btn">Save profile</button>
        </form>
      </div>

      <div className="panel">
        <h2>Email notifications</h2>
        <form className="stack" onSubmit={savePrefs}>
          <label>
            <input
              type="checkbox"
              checked={prefs.taskAssigned}
              onChange={(e) => setPrefs((p) => ({ ...p, taskAssigned: e.target.checked }))}
            />{' '}
            Task assigned to me
          </label>
          <label>
            <input
              type="checkbox"
              checked={prefs.dueSoon}
              onChange={(e) => setPrefs((p) => ({ ...p, dueSoon: e.target.checked }))}
            />{' '}
            Due within 24 hours
          </label>
          <label>
            <input
              type="checkbox"
              checked={prefs.meetingUpdates}
              onChange={(e) => setPrefs((p) => ({ ...p, meetingUpdates: e.target.checked }))}
            />{' '}
            Meeting created or changed
          </label>
          <button className="btn secondary">Save preferences</button>
        </form>
      </div>

      <div className="panel">
        <h2>Delete account</h2>
        <p>Removes your account and personal data (GDPR).</p>
        <button className="btn danger" type="button" onClick={deleteAccount}>
          Delete my account
        </button>
      </div>
    </div>
  );
}
