import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

export default function Dashboard() {
  const [items, setItems] = useState([]);
  const [courses, setCourses] = useState([]);
  const [groups, setGroups] = useState([]);
  const [courseId, setCourseId] = useState('');
  const [groupId, setGroupId] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.get('/api/courses'), api.get('/api/groups')])
      .then(([c, g]) => {
        setCourses(c.courses);
        setGroups(g.groups);
      })
      .catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    const params = new URLSearchParams();
    if (courseId) params.set('courseId', courseId);
    if (groupId) params.set('groupId', groupId);
    const qs = params.toString();
    api
      .get(`/api/dashboard${qs ? `?${qs}` : ''}`)
      .then((data) => setItems(data.items))
      .catch((err) => setError(err.message));
  }, [courseId, groupId]);

  return (
    <div>
      <div className="section-head">
        <div>
          <h1>Dashboard</h1>
          <p>Upcoming deadlines and open tasks, sorted by date.</p>
        </div>
        <Link className="btn small" to="/app/groups">
          New group work
        </Link>
      </div>

      <div className="panel">
        <div className="grid-2">
          <label>
            Filter by course
            <select value={courseId} onChange={(e) => setCourseId(e.target.value)}>
              <option value="">All courses</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Filter by group
            <select value={groupId} onChange={(e) => setGroupId(e.target.value)}>
              <option value="">All groups</option>
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="panel">
        {error && <div className="error">{error}</div>}
        {!items.length && <p>Nothing due yet. Add a course deadline or create a group task.</p>}
        <ul className="list">
          {items.map((item) => (
            <li key={`${item.kind}-${item.id}`} className="list-item">
              <div>
                <strong>{item.title}</strong>
                <div className="muted">
                  {item.kind === 'deadline'
                    ? `Course · ${item.courseName}`
                    : `Task · ${item.groupName}${item.status ? ` · ${item.status}` : ''}`}
                </div>
              </div>
              <div>
                {item.dueDate && <span className="muted">{String(item.dueDate).slice(0, 10)}</span>}{' '}
                {item.highlight && (
                  <span className={`badge ${item.highlight}`}>
                    {item.highlight === 'overdue' ? 'Overdue' : 'Due soon'}
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
