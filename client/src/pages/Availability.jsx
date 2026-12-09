import { useEffect, useState } from 'react';
import { api } from '../api';
import { useConfirm } from '../confirm';

export default function Availability() {
  const confirm = useConfirm();
  const [slots, setSlots] = useState([]);
  const [slotStart, setSlotStart] = useState('');
  const [slotEnd, setSlotEnd] = useState('');
  const [label, setLabel] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function load() {
    const data = await api.get('/api/availability');
    setSlots(data.slots);
  }

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, []);

  async function addSlot(e) {
    e.preventDefault();
    setError('');
    const next = [
      ...slots,
      {
        slotStart: new Date(slotStart).toISOString(),
        slotEnd: new Date(slotEnd).toISOString(),
        label,
      },
    ];
    try {
      const data = await api.put('/api/availability', { slots: next });
      setSlots(data.slots);
      setSlotStart('');
      setSlotEnd('');
      setLabel('');
      setMessage('Availability saved');
    } catch (err) {
      setError(err.message);
    }
  }

  async function removeSlot(id) {
    const ok = await confirm({
      title: 'Delete this slot?',
      message: 'Are you sure you want to delete this availability slot?',
      confirmLabel: 'Delete slot',
    });
    if (!ok) return;
    const next = slots
      .filter((s) => s.id !== id)
      .map((s) => ({
        slotStart: s.slotStart,
        slotEnd: s.slotEnd,
        label: s.label,
      }));
    const data = await api.put('/api/availability', { slots: next });
    setSlots(data.slots);
  }

  return (
    <div>
      <div className="section-head">
        <div>
          <h1>Availability</h1>
          <p>Enter times when you are free so groups can find a meeting slot.</p>
        </div>
      </div>

      <div className="panel">
        <form className="stack" onSubmit={addSlot}>
          <div className="grid-2">
            <label>
              Free from
              <input
                type="datetime-local"
                value={slotStart}
                onChange={(e) => setSlotStart(e.target.value)}
                required
              />
            </label>
            <label>
              Free until
              <input
                type="datetime-local"
                value={slotEnd}
                onChange={(e) => setSlotEnd(e.target.value)}
                required
              />
            </label>
          </div>
          <label>
            Label (optional)
            <input value={label} onChange={(e) => setLabel(e.target.value)} />
          </label>
          <button className="btn">Add slot</button>
        </form>
        {error && <div className="error">{error}</div>}
        {message && <div className="success">{message}</div>}
      </div>

      <div className="panel">
        <ul className="list">
          {slots.map((s) => (
            <li key={s.id} className="list-item">
              <div>
                {new Date(s.slotStart).toLocaleString()} → {new Date(s.slotEnd).toLocaleString()}
                {s.label ? ` · ${s.label}` : ''}
              </div>
              <button className="btn small secondary" type="button" onClick={() => removeSlot(s.id)}>
                Remove
              </button>
            </li>
          ))}
          {!slots.length && <p>No availability yet.</p>}
        </ul>
      </div>
    </div>
  );
}
