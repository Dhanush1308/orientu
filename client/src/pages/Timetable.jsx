import { useEffect, useState } from 'react';
import { Calendar, Plus, Trash2, Clock, BookOpen, Layers } from 'lucide-react';
import api from '../api/axios';
import Header from '../components/Header';
import Modal from '../components/Modal';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function Timetable() {
  const [entries, setEntries] = useState([]);
  const [selectedDay, setSelectedDay] = useState('Mon');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState({ day: 'Mon', startTime: '09:00', endTime: '10:00', subject: '', type: 'Lecture' });
  const [error, setError] = useState('');

  const load = () => api.get('/timetable').then((res) => setEntries(res.data));

  useEffect(() => {
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const todayStr = dayNames[new Date().getDay()];
    if (DAYS.includes(todayStr)) {
      setSelectedDay(todayStr);
      setForm((f) => ({ ...f, day: todayStr }));
    }
    load();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/timetable', form);
      setForm({ day: selectedDay, startTime: '09:00', endTime: '10:00', subject: '', type: 'Lecture' });
      setIsModalOpen(false);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not add entry');
    }
  };

  const handleDelete = async (id) => {
    await api.delete(`/timetable/${id}`);
    load();
  };

  const dayEntries = entries.filter((e) => e.day === selectedDay);

  return (
    <div className="app-viewport">
      <Header />

      <main className="container">
        {/* Header Action Bar */}
        <div className="flex-between" style={{ marginBottom: '1.5rem' }}>
          <div>
            <h1>Weekly Schedule & Timetable</h1>
            <p className="muted" style={{ fontSize: '1rem', marginTop: '2px' }}>
              Organize your daily lecture slots, lab practicals, and tutorial sessions.
            </p>
          </div>

          <button
            className="btn-primary"
            onClick={() => {
              setForm((f) => ({ ...f, day: selectedDay }));
              setIsModalOpen(true);
            }}
            style={{ gap: '6px' }}
          >
            <Plus size={18} /> Add Class Slot
          </button>
        </div>

        {/* Day selector tabs */}
        <div className="day-tabs" style={{ marginBottom: '1.5rem' }}>
          {DAYS.map((d) => (
            <div
              key={d}
              className={`day-tab ${selectedDay === d ? 'active' : ''}`}
              onClick={() => setSelectedDay(d)}
            >
              {d}
            </div>
          ))}
        </div>

        {/* Schedule List / Grid for Selected Day */}
        {dayEntries.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '3.5rem 1rem' }}>
            <div
              className="flex-center"
              style={{
                width: 56,
                height: 56,
                borderRadius: '50%',
                background: 'rgba(99, 102, 241, 0.1)',
                color: 'var(--accent-indigo)',
                margin: '0 auto 1rem',
              }}
            >
              <BookOpen size={28} />
            </div>
            <h3>No classes scheduled for {selectedDay}</h3>
            <p className="muted" style={{ fontSize: '0.95rem', marginTop: '4px', marginBottom: '1.5rem' }}>
              Enjoy your free time or add your lecture slots to stay organized.
            </p>
            <button
              className="btn-secondary"
              onClick={() => {
                setForm((f) => ({ ...f, day: selectedDay }));
                setIsModalOpen(true);
              }}
              style={{ width: 'auto' }}
            >
              <Plus size={16} /> Add {selectedDay} Class Slot
            </button>
          </div>
        ) : (
          <div className="grid-2col-equal">
            {dayEntries.map((e) => (
              <div
                key={e._id}
                className="card card-glass"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '1.25rem 1.5rem',
                  marginBottom: 0,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div
                    className="flex-center"
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 'var(--radius-sm)',
                      background:
                        e.type === 'Lab'
                          ? 'rgba(139, 92, 246, 0.12)'
                          : e.type === 'Tutorial'
                          ? 'rgba(16, 185, 129, 0.12)'
                          : 'rgba(99, 102, 241, 0.12)',
                      color:
                        e.type === 'Lab'
                          ? 'var(--accent-purple)'
                          : e.type === 'Tutorial'
                          ? 'var(--accent-emerald)'
                          : 'var(--accent-indigo)',
                    }}
                  >
                    {e.type === 'Lab' ? <Layers size={22} /> : <BookOpen size={22} />}
                  </div>

                  <div>
                    <h4 style={{ fontSize: '1.1rem' }}>{e.subject}</h4>
                    <div className="flex-center" style={{ gap: '6px', justifyContent: 'flex-start', marginTop: '4px' }}>
                      <Clock size={14} color="var(--text-muted)" />
                      <span className="muted" style={{ fontSize: '0.85rem' }}>
                        {e.startTime} - {e.endTime}
                      </span>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span
                    className={`tag ${
                      e.type === 'Lab' ? 'tag-purple' : e.type === 'Tutorial' ? 'tag-emerald' : ''
                    }`}
                  >
                    {e.type}
                  </span>

                  <button
                    className="btn-icon"
                    onClick={() => handleDelete(e._id)}
                    style={{ color: 'var(--accent-rose)' }}
                    title="Delete Class Slot"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Modal Dialog Form */}
        <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add Class Slot">
          <form onSubmit={handleSubmit}>
            <label className="muted" style={{ fontSize: '0.8rem', marginBottom: '4px', display: 'block' }}>
              Day of Week
            </label>
            <select name="day" value={form.day} onChange={handleChange}>
              {DAYS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>

            <label className="muted" style={{ fontSize: '0.8rem', marginBottom: '4px', display: 'block' }}>
              Subject Name
            </label>
            <input
              name="subject"
              placeholder="e.g. Operating Systems & Networks"
              value={form.subject}
              onChange={handleChange}
              required
            />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div>
                <label className="muted" style={{ fontSize: '0.8rem', marginBottom: '4px', display: 'block' }}>
                  Start Time
                </label>
                <input
                  name="startTime"
                  placeholder="09:00 AM"
                  value={form.startTime}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <label className="muted" style={{ fontSize: '0.8rem', marginBottom: '4px', display: 'block' }}>
                  End Time
                </label>
                <input
                  name="endTime"
                  placeholder="10:00 AM"
                  value={form.endTime}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <label className="muted" style={{ fontSize: '0.8rem', marginBottom: '4px', display: 'block' }}>
              Session Type
            </label>
            <select name="type" value={form.type} onChange={handleChange}>
              <option value="Lecture">Lecture</option>
              <option value="Lab">Lab</option>
              <option value="Tutorial">Tutorial</option>
            </select>

            {error && <div className="error">{error}</div>}

            <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '0.5rem' }}>
              Save to Timetable
            </button>
          </form>
        </Modal>
      </main>
    </div>
  );
}