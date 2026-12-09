import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

export default function Groups() {
  const [groups, setGroups] = useState([]);
  const [name, setName] = useState('');
  const [token, setToken] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function load() {
    const data = await api.get('/api/groups');
    setGroups(data.groups);
  }

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, []);

  async function createGroup(e) {
    e.preventDefault();
    setError('');
    try {
      await api.post('/api/groups', { name });
      setName('');
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function joinGroup(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const data = await api.post('/api/groups/join', { token });
      setToken('');
      setMessage(`Joined ${data.group.name}`);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <div className="section-head">
        <div>
          <h1>Study groups</h1>
          <p>Create a group or join with an invite token.</p>
        </div>
      </div>

      <div className="grid-2">
        <div className="panel">
          <h2>Create group</h2>
          <form className="stack" onSubmit={createGroup}>
            <label>
              Name
              <input value={name} onChange={(e) => setName(e.target.value)} required />
            </label>
            <button className="btn">Create</button>
          </form>
        </div>
        <div className="panel">
          <h2>Join with invite</h2>
          <form className="stack" onSubmit={joinGroup}>
            <label>
              Invite token
              <input value={token} onChange={(e) => setToken(e.target.value)} required />
            </label>
            <button className="btn secondary">Join</button>
          </form>
        </div>
      </div>

      {error && <div className="error">{error}</div>}
      {message && <div className="success">{message}</div>}

      <div className="panel">
        <ul className="list">
          {groups.map((g) => (
            <li key={g.id} className="list-item">
              <div>
                <Link to={`/app/groups/${g.id}`}>
                  <strong>{g.name}</strong>
                </Link>
                <div className="muted">
                  {g.memberCount} members · {g.role}
                </div>
              </div>
              <Link className="btn small" to={`/app/groups/${g.id}`}>
                Open
              </Link>
            </li>
          ))}
          {!groups.length && <p>No groups yet.</p>}
        </ul>
      </div>
    </div>
  );
}
