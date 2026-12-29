import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import api from '../api/axios';
import {
  Flame,
  Calendar,
  Clock,
  MapPin,
  Bookmark,
  BookmarkCheck,
  Search,
  Users,
  Compass,
  Sparkles,
  ChevronRight,
  Filter,
  CheckCircle2,
  Share2
} from 'lucide-react';

export default function CampusPulse() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [timeFilter, setTimeFilter] = useState('all'); // 'all' | 'today' | 'reminders'
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    fetchEvents();
  }, [timeFilter]);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const url = timeFilter === 'reminders' ? '/events?filter=reminders' : '/events';
      const res = await api.get(url);
      setEvents(res.data);
    } catch (err) {
      setError('Unable to load campus events feed');
    } finally {
      setLoading(false);
    }
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3500);
  };

  const toggleReminder = async (eventId) => {
    try {
      const res = await api.post(`/events/${eventId}/reminder`);
      setEvents((prev) =>
        prev.map((e) =>
          e._id === eventId ? { ...e, hasReminder: res.data.hasReminder } : e
        )
      );
      showToast(res.data.hasReminder ? 'Reminder saved for this event! 🔔' : 'Reminder removed');
    } catch (err) {
      alert('Failed to update event reminder');
    }
  };

  const isToday = (dateString) => {
    const today = new Date();
    const eventDate = new Date(dateString);
    return (
      eventDate.getDate() === today.getDate() &&
      eventDate.getMonth() === today.getMonth() &&
      eventDate.getFullYear() === today.getFullYear()
    );
  };

  const filteredEvents = events.filter((e) => {
    const matchesCategory = selectedCategory === 'All' || e.category === selectedCategory;
    const matchesTime = timeFilter !== 'today' || isToday(e.date);
    const matchesSearch =
      e.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.organizer.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.venue.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.description.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesCategory && matchesTime && matchesSearch;
  });

  const todayCount = events.filter((e) => isToday(e.date)).length;
  const remindersCount = events.filter((e) => e.hasReminder).length;

  return (
    <div className="app-viewport">
      <Header />
      <div className="container">

        {/* Toast Alert */}
        {toastMessage && (
          <div
            style={{
              position: 'fixed',
              top: '80px',
              right: '24px',
              zIndex: 3000,
              background: 'var(--accent-indigo)',
              color: '#ffffff',
              padding: '0.85rem 1.25rem',
              borderRadius: 'var(--radius-md)',
              boxShadow: 'var(--shadow-lg)',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '0.9rem',
              fontWeight: 600,
              animation: 'fadeIn 0.2s ease-out'
            }}
          >
            <CheckCircle2 size={18} /> {toastMessage}
          </div>
        )}

        {/* Hero Section */}
        <div className="card card-hero" style={{ marginBottom: '1.75rem' }}>
          <div className="flex-between" style={{ flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <div style={{ display: 'flex', gap: '6px', marginBottom: '8px' }}>
                <span className="tag tag-indigo">
                  <Flame size={13} /> Campus Pulse
                </span>
                <span className="tag tag-amber">Live Activity Feed</span>
              </div>
              <h1 style={{ fontSize: '2rem', marginTop: '4px' }}>
                Daily Happenings & Orientation Events ⚡
              </h1>
              <p className="muted" style={{ fontSize: '1rem', marginTop: '4px', maxWidth: '680px' }}>
                Never feel out of the loop. Explore today’s workshops, club showcases, hackathon teasers, and cultural icebreakers happening across campus.
              </p>
            </div>

            {/* Quick Stats Pill */}
            <div style={{ display: 'flex', gap: '10px' }}>
              <div
                style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-md)',
                  padding: '0.85rem 1.25rem',
                  textAlign: 'center'
                }}
              >
                <span className="muted" style={{ fontSize: '0.75rem', fontWeight: 700 }}>TODAY'S EVENTS</span>
                <h3 style={{ fontSize: '1.6rem', color: 'var(--accent-indigo)', margin: '2px 0' }}>
                  {todayCount}
                </h3>
              </div>

              <div
                style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-md)',
                  padding: '0.85rem 1.25rem',
                  textAlign: 'center'
                }}
              >
                <span className="muted" style={{ fontSize: '0.75rem', fontWeight: 700 }}>YOUR REMINDERS</span>
                <h3 style={{ fontSize: '1.6rem', color: 'var(--accent-emerald)', margin: '2px 0' }}>
                  {remindersCount}
                </h3>
              </div>
            </div>
          </div>
        </div>

        {/* Time and Category Filter Tabs */}
        <div className="flex-between" style={{ marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
          {/* Time Filter Pills */}
          <div style={{ display: 'flex', gap: '6px' }}>
            <button
              onClick={() => setTimeFilter('all')}
              className={`day-tab ${timeFilter === 'all' ? 'active' : ''}`}
              style={{
                background: timeFilter === 'all' ? 'var(--accent-indigo)' : 'var(--bg-card)',
                color: timeFilter === 'all' ? '#fff' : 'var(--text-main)',
                borderColor: timeFilter === 'all' ? 'var(--accent-indigo)' : 'var(--border-color)'
              }}
            >
              All Events
            </button>
            <button
              onClick={() => setTimeFilter('today')}
              className={`day-tab ${timeFilter === 'today' ? 'active' : ''}`}
              style={{
                background: timeFilter === 'today' ? 'var(--accent-indigo)' : 'var(--bg-card)',
                color: timeFilter === 'today' ? '#fff' : 'var(--text-main)',
                borderColor: timeFilter === 'today' ? 'var(--accent-indigo)' : 'var(--border-color)'
              }}
            >
              🔥 Happening Today ({todayCount})
            </button>
            <button
              onClick={() => setTimeFilter('reminders')}
              className={`day-tab ${timeFilter === 'reminders' ? 'active' : ''}`}
              style={{
                background: timeFilter === 'reminders' ? 'var(--accent-emerald)' : 'var(--bg-card)',
                color: timeFilter === 'reminders' ? '#fff' : 'var(--text-main)',
                borderColor: timeFilter === 'reminders' ? 'var(--accent-emerald)' : 'var(--border-color)'
              }}
            >
              🔔 Saved Reminders ({remindersCount})
            </button>
          </div>

          {/* Search Box */}
          <div style={{ position: 'relative', width: 280 }}>
            <Search size={16} color="var(--text-muted)" style={{ position: 'absolute', left: 12, top: 12 }} />
            <input
              type="text"
              placeholder="Search events, clubs, venues..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ paddingLeft: '38px', marginBottom: 0, fontSize: '0.85rem' }}
            />
          </div>
        </div>

        {/* Category Pills */}
        <div style={{ display: 'flex', gap: '6px', marginBottom: '1.75rem', flexWrap: 'wrap' }}>
          {['All', 'Orientation', 'Technical', 'Cultural', 'Sports', 'Workshop'].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`day-tab ${selectedCategory === cat ? 'active' : ''}`}
              style={{
                background: selectedCategory === cat ? 'rgba(99, 102, 241, 0.15)' : 'var(--bg-card)',
                color: selectedCategory === cat ? 'var(--accent-indigo)' : 'var(--text-muted)',
                borderColor: selectedCategory === cat ? 'var(--accent-indigo)' : 'var(--border-color)',
                padding: '0.4rem 0.85rem',
                fontSize: '0.8rem'
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading && <p className="muted">Fetching campus pulse events...</p>}
        {error && <div className="error">{error}</div>}

        {!loading && filteredEvents.length === 0 && (
          <div className="card" style={{ textAlign: 'center', padding: '3rem 1.5rem' }}>
            <p className="muted" style={{ fontSize: '1rem', marginBottom: '1rem' }}>
              No events found matching your selected criteria.
            </p>
            <button
              onClick={() => {
                setTimeFilter('all');
                setSelectedCategory('All');
                setSearchQuery('');
              }}
              className="btn-secondary btn-small"
            >
              Reset Filters
            </button>
          </div>
        )}

        {/* Events Grid */}
        <div className="grid-2col-equal">
          {filteredEvents.map((event) => {
            const isEventToday = isToday(event.date);

            return (
              <div
                key={event._id}
                className="card"
                style={{
                  padding: '1.5rem',
                  borderLeft: isEventToday ? '5px solid var(--accent-amber)' : '5px solid var(--accent-indigo)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between'
                }}
              >
                <div>
                  <div className="flex-between" style={{ marginBottom: '0.75rem' }}>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <span className="tag tag-indigo" style={{ fontWeight: 700 }}>
                        {event.category}
                      </span>
                      {isEventToday && (
                        <span className="tag tag-amber" style={{ fontWeight: 800 }}>
                          🔥 TODAY
                        </span>
                      )}
                    </div>

                    <button
                      onClick={() => toggleReminder(event._id)}
                      className="btn-icon"
                      style={{
                        color: event.hasReminder ? 'var(--accent-emerald)' : 'var(--text-muted)',
                        background: event.hasReminder ? 'rgba(16, 185, 129, 0.1)' : 'var(--bg-main)',
                        borderColor: event.hasReminder ? 'var(--accent-emerald)' : 'var(--border-color)'
                      }}
                      title={event.hasReminder ? 'Remove Reminder' : 'Save Reminder'}
                    >
                      {event.hasReminder ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
                    </button>
                  </div>

                  <h3 style={{ fontSize: '1.25rem', marginBottom: '4px' }}>{event.title}</h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.825rem', color: 'var(--accent-indigo)', fontWeight: 600, marginBottom: '0.85rem' }}>
                    <Users size={14} /> Organized by {event.organizer}
                  </div>

                  <p className="muted" style={{ fontSize: '0.875rem', lineHeight: 1.5, marginBottom: '1rem' }}>
                    {event.description}
                  </p>

                  {/* Highlights */}
                  {event.highlights?.length > 0 && (
                    <div style={{ marginBottom: '1rem' }}>
                      <ul style={{ paddingLeft: '1.25rem', fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
                        {event.highlights.map((h, idx) => (
                          <li key={idx}>{h}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div
                    style={{
                      background: 'var(--bg-main)',
                      border: '1px solid var(--border-color)',
                      borderRadius: 'var(--radius-sm)',
                      padding: '0.75rem 1rem',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '6px',
                      fontSize: '0.825rem',
                      marginBottom: '1rem'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Calendar size={14} color="var(--accent-indigo)" />
                      <span>{new Date(event.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</span>
                      <span className="muted">•</span>
                      <Clock size={14} color="var(--accent-indigo)" />
                      <span>{event.timeString}</span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <MapPin size={14} color="var(--accent-rose)" />
                      <span>{event.venue}</span>
                    </div>
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div
                  style={{
                    borderTop: '1px solid var(--border-color)',
                    paddingTop: '1rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.75rem'
                  }}
                >
                  <Link to="/navigator" style={{ textDecoration: 'none' }}>
                    <button className="btn-secondary btn-small" style={{ gap: '5px' }}>
                      <Compass size={14} /> Locate on Map
                    </button>
                  </Link>

                  <button
                    onClick={() => toggleReminder(event._id)}
                    className={`btn-small ${event.hasReminder ? 'btn-secondary' : 'btn-primary'}`}
                    style={{ gap: '5px' }}
                  >
                    {event.hasReminder ? (
                      <>
                        <BookmarkCheck size={14} /> Reminder Saved
                      </>
                    ) : (
                      <>
                        <Bookmark size={14} /> Save Reminder
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
}
