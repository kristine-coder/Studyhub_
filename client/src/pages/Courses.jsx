import { useEffect, useState } from 'react';
import { api } from '../api';
import { useConfirm } from '../confirm';

export default function Courses() {
  const confirm = useConfirm();
  const [courses, setCourses] = useState([]);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [deadlineTitle, setDeadlineTitle] = useState({});
  const [deadlineDate, setDeadlineDate] = useState({});
  const [error, setError] = useState('');

  async function load() {
    const data = await api.get('/api/courses');
    setCourses(data.courses);
  }

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, []);

  async function addCourse(e) {
    e.preventDefault();
    setError('');
    try {
      await api.post('/api/courses', { name, code });
      setName('');
      setCode('');
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function removeCourse(id) {
    const course = courses.find((c) => c.id === id);
    const label = course?.name ? `"${course.name}"` : 'this course';
    const ok = await confirm({
      title: 'Delete this course?',
      message: `Are you sure you want to delete ${label}? Deadlines in it will be removed too.`,
      confirmLabel: 'Delete course',
    });
    if (!ok) return;
    await api.delete(`/api/courses/${id}`);
    await load();
  }

  async function addDeadline(courseId) {
    setError('');
    try {
      await api.post(`/api/courses/${courseId}/deadlines`, {
        title: deadlineTitle[courseId],
        dueDate: deadlineDate[courseId],
      });
      setDeadlineTitle((s) => ({ ...s, [courseId]: '' }));
      setDeadlineDate((s) => ({ ...s, [courseId]: '' }));
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function removeDeadline(courseId, deadlineId) {
    const ok = await confirm({
      title: 'Delete this deadline?',
      message: 'Are you sure you want to delete this deadline? This cannot be undone.',
      confirmLabel: 'Delete deadline',
    });
    if (!ok) return;
    await api.delete(`/api/courses/${courseId}/deadlines/${deadlineId}`);
    await load();
  }

  return (
    <div>
      <div className="section-head">
        <div>
          <h1>Courses</h1>
          <p>Track courses and deadlines.</p>
        </div>
      </div>

      <div className="panel">
        <h2>Add course</h2>
        <form className="stack" onSubmit={addCourse}>
          <div className="grid-2">
            <label>
              Name
              <input value={name} onChange={(e) => setName(e.target.value)} required />
            </label>
            <label>
              Code
              <input value={code} onChange={(e) => setCode(e.target.value)} />
            </label>
          </div>
          <button className="btn">Save course</button>
        </form>
        {error && <div className="error">{error}</div>}
      </div>

      {courses.map((course) => (
        <div className="panel" key={course.id}>
          <div className="section-head" style={{ marginTop: 0 }}>
            <div>
              <h2>{course.name}</h2>
              {course.code && <p className="muted">{course.code}</p>}
            </div>
            <button className="btn small danger" type="button" onClick={() => removeCourse(course.id)}>
              Delete
            </button>
          </div>
          <ul className="list">
            {(course.deadlines || []).map((d) => (
              <li key={d.id} className="list-item">
                <span>
                  {d.title} · {String(d.dueDate).slice(0, 10)}
                </span>
                <button
                  className="btn small secondary"
                  type="button"
                  onClick={() => removeDeadline(course.id, d.id)}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
          <div className="grid-2" style={{ marginTop: '0.75rem' }}>
            <label>
              Deadline title
              <input
                value={deadlineTitle[course.id] || ''}
                onChange={(e) => setDeadlineTitle((s) => ({ ...s, [course.id]: e.target.value }))}
              />
            </label>
            <label>
              Due date
              <input
                type="date"
                value={deadlineDate[course.id] || ''}
                onChange={(e) => setDeadlineDate((s) => ({ ...s, [course.id]: e.target.value }))}
              />
            </label>
          </div>
          <button className="btn small" type="button" style={{ marginTop: '0.75rem' }} onClick={() => addDeadline(course.id)}>
            Add deadline
          </button>
        </div>
      ))}
    </div>
  );
}
