import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api';
import { useConfirm } from '../confirm';

const TABS = ['tasks', 'meetings', 'notes', 'members'];

export default function GroupDetail() {
  const { groupId } = useParams();
  const confirm = useConfirm();
  const [tab, setTab] = useState('tasks');
  const [group, setGroup] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [meetings, setMeetings] = useState([]);
  const [notes, setNotes] = useState([]);
  const [common, setCommon] = useState(null);
  const [error, setError] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');

  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    dueDate: '',
    assigneeId: '',
  });
  const [confirmPast, setConfirmPast] = useState(false);
  const [meetingForm, setMeetingForm] = useState({ title: '', startsAt: '', placeOrLink: '' });
  const [noteForm, setNoteForm] = useState({ title: '', body: '' });
  const [noteQuery, setNoteQuery] = useState('');

  async function loadGroup() {
    const data = await api.get(`/api/groups/${groupId}`);
    setGroup(data.group);
  }

  async function loadTasks() {
    const data = await api.get(`/api/groups/${groupId}/tasks`);
    setTasks(data.tasks);
  }

  async function loadMeetings() {
    const [m, c] = await Promise.all([
      api.get(`/api/groups/${groupId}/meetings`),
      api.get(`/api/groups/${groupId}/meetings/common-times`),
    ]);
    setMeetings(m.meetings);
    setCommon(c);
  }

  async function loadNotes(q = noteQuery) {
    const qs = q ? `?q=${encodeURIComponent(q)}` : '';
    const data = await api.get(`/api/groups/${groupId}/notes${qs}`);
    setNotes(data.notes);
  }

  useEffect(() => {
    loadGroup().catch((err) => setError(err.message));
  }, [groupId]);

  useEffect(() => {
    if (tab === 'tasks') loadTasks().catch((err) => setError(err.message));
    if (tab === 'meetings') loadMeetings().catch((err) => setError(err.message));
    if (tab === 'notes') loadNotes().catch((err) => setError(err.message));
  }, [tab, groupId]);

  async function createTask(e) {
    e.preventDefault();
    setError('');
    try {
      await api.post(`/api/groups/${groupId}/tasks`, {
        ...taskForm,
        assigneeId: taskForm.assigneeId || null,
        confirmPastDueDate: confirmPast,
      });
      setTaskForm({ title: '', description: '', dueDate: '', assigneeId: '' });
      setConfirmPast(false);
      await loadTasks();
    } catch (err) {
      if (err.data?.needsConfirmation) {
        setConfirmPast(true);
        setError(err.data.error);
      } else {
        setError(err.message);
      }
    }
  }

  async function updateTask(taskId, patch) {
    await api.patch(`/api/groups/${groupId}/tasks/${taskId}`, patch);
    await loadTasks();
  }

  async function deleteTask(taskId) {
    const task = tasks.find((t) => t.id === taskId);
    const label = task?.title ? `"${task.title}"` : 'this task';
    const ok = await confirm({
      title: 'Delete this task?',
      message: `Are you sure you want to delete ${label}? This cannot be undone.`,
      confirmLabel: 'Delete task',
    });
    if (!ok) return;
    await api.delete(`/api/groups/${groupId}/tasks/${taskId}`);
    await loadTasks();
  }

  async function invite(e) {
    e.preventDefault();
    await api.post(`/api/groups/${groupId}/invitations`, { email: inviteEmail });
    setInviteEmail('');
    await loadGroup();
  }

  async function scheduleMeeting(e) {
    e.preventDefault();
    setError('');
    try {
      await api.post(`/api/groups/${groupId}/meetings`, meetingForm);
      setMeetingForm({ title: '', startsAt: '', placeOrLink: '' });
      await loadMeetings();
    } catch (err) {
      setError(err.message);
    }
  }

  async function respond(meetingId, accepts) {
    await api.post(`/api/groups/${groupId}/meetings/${meetingId}/respond`, { accepts });
    await loadMeetings();
  }

  async function saveNote(e) {
    e.preventDefault();
    await api.post(`/api/groups/${groupId}/notes`, noteForm);
    setNoteForm({ title: '', body: '' });
    await loadNotes();
  }

  async function deleteNote(id) {
    const note = notes.find((n) => n.id === id);
    const label = note?.title ? `"${note.title}"` : 'this note';
    const ok = await confirm({
      title: 'Delete this note?',
      message: `Are you sure you want to delete ${label}? This cannot be undone.`,
      confirmLabel: 'Delete note',
    });
    if (!ok) return;
    await api.delete(`/api/groups/${groupId}/notes/${id}`);
    await loadNotes();
  }

  if (!group) return <p>Loading group…</p>;

  return (
    <div>
      <p>
        <Link to="/app/groups">← Groups</Link>
      </p>
      <div className="section-head">
        <div>
          <h1>{group.name}</h1>
          <p>
            Invite token: <code>{group.inviteToken}</code>
          </p>
        </div>
      </div>

      <div className="tabs">
        {TABS.map((t) => (
          <button key={t} type="button" className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>

      {error && <div className="error">{error}</div>}

      {tab === 'tasks' && (
        <>
          <div className="panel">
            <h2>New task</h2>
            <form className="stack" onSubmit={createTask}>
              <label>
                Title
                <input
                  value={taskForm.title}
                  onChange={(e) => setTaskForm((f) => ({ ...f, title: e.target.value }))}
                />
              </label>
              <label>
                Description
                <textarea
                  value={taskForm.description}
                  onChange={(e) => setTaskForm((f) => ({ ...f, description: e.target.value }))}
                />
              </label>
              <div className="grid-2">
                <label>
                  Due date
                  <input
                    type="date"
                    value={taskForm.dueDate}
                    onChange={(e) => setTaskForm((f) => ({ ...f, dueDate: e.target.value }))}
                  />
                </label>
                <label>
                  Responsible
                  <select
                    value={taskForm.assigneeId}
                    onChange={(e) => setTaskForm((f) => ({ ...f, assigneeId: e.target.value }))}
                  >
                    <option value="">Unassigned</option>
                    {group.members.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              {confirmPast && (
                <label>
                  <input
                    type="checkbox"
                    checked={confirmPast}
                    onChange={(e) => setConfirmPast(e.target.checked)}
                  />{' '}
                  Confirm saving a past due date
                </label>
              )}
              <button className="btn">Save task</button>
            </form>
          </div>
          <div className="panel">
            <ul className="list">
              {tasks.map((t) => (
                <li key={t.id} className="list-item">
                  <div>
                    <strong>{t.title}</strong>
                    <div className="muted">
                      {t.assigneeName || 'Unassigned'} · {t.dueDate ? String(t.dueDate).slice(0, 10) : 'No date'}
                    </div>
                  </div>
                  <div className="stack">
                    <select value={t.status} onChange={(e) => updateTask(t.id, { status: e.target.value })}>
                      <option>To do</option>
                      <option>In progress</option>
                      <option>Done</option>
                    </select>
                    <button className="btn small danger" type="button" onClick={() => deleteTask(t.id)}>
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}

      {tab === 'meetings' && (
        <>
          <div className="panel">
            <h2>Suggested times</h2>
            {common && (
              <p>
                Mode: <strong>{common.mode}</strong>
                {common.mode !== 'choose-freely' &&
                  ` · ${common.freeMembers} of ${common.totalMembers} free`}
              </p>
            )}
            <ul className="list">
              {(common?.times || []).map((time) => (
                <li key={time} className="list-item">
                  <span>{new Date(time).toLocaleString()}</span>
                  <button
                    type="button"
                    className="btn small"
                    onClick={() =>
                      setMeetingForm((f) => ({
                        ...f,
                        startsAt: time.slice(0, 16),
                      }))
                    }
                  >
                    Use
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div className="panel">
            <h2>Schedule meeting</h2>
            <form className="stack" onSubmit={scheduleMeeting}>
              <label>
                Title
                <input
                  value={meetingForm.title}
                  onChange={(e) => setMeetingForm((f) => ({ ...f, title: e.target.value }))}
                  required
                />
              </label>
              <label>
                Start
                <input
                  type="datetime-local"
                  value={meetingForm.startsAt}
                  onChange={(e) => setMeetingForm((f) => ({ ...f, startsAt: e.target.value }))}
                  required
                />
              </label>
              <label>
                Place or link
                <input
                  value={meetingForm.placeOrLink}
                  onChange={(e) => setMeetingForm((f) => ({ ...f, placeOrLink: e.target.value }))}
                />
              </label>
              <button className="btn">Save meeting</button>
            </form>
          </div>
          <div className="panel">
            <ul className="list">
              {meetings.map((m) => (
                <li key={m.id} className="list-item">
                  <div>
                    <strong>{m.title}</strong>
                    <div className="muted">
                      {new Date(m.startsAt).toLocaleString()} · {m.placeOrLink || 'No place'}
                    </div>
                    <div className="muted">
                      {m.responses.map((r) => `${r.name}: ${r.response}`).join(' · ')}
                    </div>
                  </div>
                  <div className="cta-row">
                    <button className="btn small" type="button" onClick={() => respond(m.id, true)}>
                      Accept
                    </button>
                    <button className="btn small secondary" type="button" onClick={() => respond(m.id, false)}>
                      Decline
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}

      {tab === 'notes' && (
        <>
          <div className="panel">
            <form
              className="stack"
              onSubmit={(e) => {
                e.preventDefault();
                loadNotes(noteQuery);
              }}
            >
              <label>
                Search notes
                <input value={noteQuery} onChange={(e) => setNoteQuery(e.target.value)} />
              </label>
              <button className="btn secondary">Search</button>
            </form>
          </div>
          <div className="panel">
            <h2>New note</h2>
            <form className="stack" onSubmit={saveNote}>
              <label>
                Title
                <input
                  value={noteForm.title}
                  onChange={(e) => setNoteForm((f) => ({ ...f, title: e.target.value }))}
                  required
                />
              </label>
              <label>
                Body
                <textarea
                  value={noteForm.body}
                  onChange={(e) => setNoteForm((f) => ({ ...f, body: e.target.value }))}
                />
              </label>
              <button className="btn">Save note</button>
            </form>
          </div>
          <div className="panel">
            <ul className="list">
              {notes.map((n) => (
                <li key={n.id} className="list-item">
                  <div>
                    <strong>{n.title}</strong>
                    <p>{n.body}</p>
                    <div className="muted">
                      Last edited by {n.updatedByName} · {new Date(n.updatedAt).toLocaleString()}
                    </div>
                  </div>
                  <button className="btn small danger" type="button" onClick={() => deleteNote(n.id)}>
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}

      {tab === 'members' && (
        <div className="panel">
          <h2>Members</h2>
          <ul className="list">
            {group.members.map((m) => (
              <li key={m.id} className="list-item">
                <span>
                  {m.name} · {m.email} · {m.role}
                </span>
                {group.role === 'owner' && m.role !== 'owner' && (
                  <button
                    className="btn small danger"
                    type="button"
                    onClick={async () => {
                      const ok = await confirm({
                        title: 'Remove this member?',
                        message: `Are you sure you want to remove ${m.name} from the group?`,
                        confirmLabel: 'Remove member',
                      });
                      if (!ok) return;
                      await api.delete(`/api/groups/${groupId}/members/${m.id}`);
                      await loadGroup();
                    }}
                  >
                    Remove
                  </button>
                )}
              </li>
            ))}
          </ul>
          {group.role === 'owner' && (
            <form className="stack" onSubmit={invite} style={{ marginTop: '1rem' }}>
              <label>
                Invite by email
                <input
                  type="email"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  required
                />
              </label>
              <button className="btn">Send invite</button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
