import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Compass, Calendar, MessageSquare, Utensils, Clock, ChevronRight, BookOpen, AlertCircle, Sparkles, MapPin, FlaskConical, Users, FileText, Flame } from 'lucide-react';
import api from '../api/axios';
import Header from '../components/Header';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard')
      .then((res) => {
        setData(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Dashboard fetch failed', err);
        setLoading(false);
      });
  }, []);

  return (
    <div className="app-viewport">
      <Header />

      <main className="container">
        {/* Full-width Hero Welcome Section */}
        <div className="card card-hero" style={{ marginBottom: '2rem' }}>
          <div className="flex-between" style={{ flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <div style={{ display: 'flex', gap: '6px', marginBottom: '8px', flexWrap: 'wrap' }}>
                <span className="tag tag-indigo">
                  <Sparkles size={13} /> Fresher Companion Portal
                </span>

              </div>
              <h1 style={{ fontSize: '2rem', marginTop: '4px' }}>
                Welcome to Campus, {user?.name ? user.name.split(' ')[0] : 'Fresher'}! 🎓
              </h1>
              <p className="muted" style={{ fontSize: '1rem', marginTop: '4px' }}>
                Your 1st-year orientation companion: campus navigation, schedule tracking & senior doubt resolution.
              </p>
            </div>

            {/* Quick Stats Counter Pills */}
            <div style={{ display: 'flex', gap: '1rem' }}>
              <div
                style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-md)',
                  padding: '0.85rem 1.25rem',
                  textAlign: 'center',
                  minWidth: 120,
                }}
              >
                <span className="muted" style={{ fontSize: '0.75rem', fontWeight: 600 }}>TODAY'S CLASSES</span>
                <h3 style={{ fontSize: '1.5rem', color: 'var(--accent-indigo)', marginTop: '2px' }}>
                  {loading ? '...' : data?.todaysClasses?.length || 0}
                </h3>
              </div>

              <div
                style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-md)',
                  padding: '0.85rem 1.25rem',
                  textAlign: 'center',
                  minWidth: 120,
                }}
              >
                <span className="muted" style={{ fontSize: '0.75rem', fontWeight: 600 }}>OPEN QUERIES</span>
                <h3 style={{ fontSize: '1.5rem', color: 'var(--accent-amber)', marginTop: '2px' }}>
                  {loading ? '...' : data?.openQueryCount || 0}
                </h3>
              </div>
            </div>
          </div>
        </div>

        {/* 2-Column Desktop Grid Layout */}
        <div className="grid-2col-main-side">
          
          {/* Main Left Column */}
          <div>
            {/* Today's Schedule Timeline Card */}
            <div className="card">
              <div className="flex-between" style={{ marginBottom: '1.25rem' }}>
                <div className="flex-center" style={{ gap: '10px' }}>
                  <div
                    className="flex-center"
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 'var(--radius-sm)',
                      background: 'rgba(99, 102, 241, 0.1)',
                      color: 'var(--accent-indigo)',
                    }}
                  >
                    <BookOpen size={20} />
                  </div>
                  <div>
                    <h3>Today's Class Schedule</h3>
                    <p className="muted" style={{ fontSize: '0.8rem' }}>Automated timeline for your registered subjects</p>
                  </div>
                </div>

                <Link to="/timetable" style={{ textDecoration: 'none' }}>
                  <button className="btn-secondary btn-small" style={{ gap: '4px' }}>
                    Open Full Timetable <ChevronRight size={14} />
                  </button>
                </Link>
              </div>

              {loading && <p className="muted">Loading schedule...</p>}

              {!loading && data?.todaysClasses?.length === 0 && (
                <div style={{ textAlign: 'center', padding: '2rem 1rem' }}>
                  <p className="muted" style={{ marginBottom: '1rem', fontSize: '0.95rem' }}>
                    🎉 You have no scheduled lectures for today!
                  </p>
                  <Link to="/timetable" style={{ textDecoration: 'none' }}>
                    <button className="btn-primary btn-small">Manage Timetable</button>
                  </Link>
                </div>
              )}

              {!loading &&
                data?.todaysClasses?.map((c) => (
                  <div
                    key={c._id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '1rem 1.25rem',
                      borderRadius: 'var(--radius-sm)',
                      background: 'var(--bg-main)',
                      marginBottom: '0.75rem',
                      borderLeft: '4px solid var(--accent-indigo)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <div
                        className="flex-center"
                        style={{
                          width: 44,
                          height: 44,
                          borderRadius: 'var(--radius-sm)',
                          background: 'var(--bg-card)',
                          border: '1px solid var(--border-color)',
                          color: 'var(--accent-indigo)',
                          fontWeight: 700,
                          fontSize: '0.85rem',
                        }}
                      >
                        <Clock size={18} />
                      </div>
                      <div>
                        <h4 style={{ fontSize: '1.05rem' }}>{c.subject}</h4>
                        <p className="muted" style={{ fontSize: '0.85rem', marginTop: '2px' }}>
                          {c.startTime} - {c.endTime || 'End'}
                        </p>
                      </div>
                    </div>

                    <span className={`tag ${c.type === 'Lab' ? 'tag-purple' : c.type === 'Tutorial' ? 'tag-emerald' : ''}`}>
                      {c.type}
                    </span>
                  </div>
                ))}
            </div>

            {/* Quick Action Grid */}
            <div className="flex-between" style={{ marginBottom: '1rem', marginTop: '1.75rem' }}>
              <h3 style={{ fontSize: '1.2rem' }}>Quick Services & Shortcuts</h3>
              <span className="muted" style={{ fontSize: '0.8rem', fontWeight: 600 }}>8 Campus Tools</span>
            </div>

            <div className="action-grid">
              <Link to="/pre-lab" className="action-card action-card-indigo">
                <div className="action-icon" style={{ background: 'rgba(99, 102, 241, 0.12)', color: 'var(--accent-indigo)' }}>
                  <FlaskConical size={24} />
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
                    <h4 style={{ fontSize: '1rem' }}>Pre-Lab Readiness</h4>
                    <span className="tag tag-indigo" style={{ fontSize: '0.65rem', padding: '1px 6px' }}>Checklist</span>
                  </div>
                  <p className="muted" style={{ fontSize: '0.825rem' }}>Compilers, lab coats & viva tips</p>
                </div>
                <ChevronRight size={18} className="action-arrow" />
              </Link>

              <Link to="/club-match" className="action-card action-card-purple">
                <div className="action-icon" style={{ background: 'rgba(139, 92, 246, 0.12)', color: 'var(--accent-purple)' }}>
                  <Users size={24} />
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
                    <h4 style={{ fontSize: '1rem' }}>Club Match Finder</h4>
                    <span className="tag tag-purple" style={{ fontSize: '0.65rem', padding: '1px 6px' }}>Quiz</span>
                  </div>
                  <p className="muted" style={{ fontSize: '0.825rem' }}>Find chapters & connect with leads</p>
                </div>
                <ChevronRight size={18} className="action-arrow" />
              </Link>

              <Link to="/doc-tracker" className="action-card action-card-rose">
                <div className="action-icon" style={{ background: 'rgba(244, 63, 94, 0.12)', color: 'var(--accent-rose)' }}>
                  <FileText size={24} />
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
                    <h4 style={{ fontSize: '1rem' }}>Document Tracker</h4>
                    <span className="tag tag-rose" style={{ fontSize: '0.65rem', padding: '1px 6px' }}>Deadlines</span>
                  </div>
                  <p className="muted" style={{ fontSize: '0.825rem' }}>Anti-ragging & verification docs</p>
                </div>
                <ChevronRight size={18} className="action-arrow" />
              </Link>

              <Link to="/campus-pulse" className="action-card action-card-amber">
                <div className="action-icon" style={{ background: 'rgba(245, 158, 11, 0.12)', color: 'var(--accent-amber)' }}>
                  <Flame size={24} />
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
                    <h4 style={{ fontSize: '1rem' }}>Campus Pulse</h4>
                    <span className="tag tag-amber" style={{ fontSize: '0.65rem', padding: '1px 6px' }}>Live Feed</span>
                  </div>
                  <p className="muted" style={{ fontSize: '0.825rem' }}>Today's events & reminders</p>
                </div>
                <ChevronRight size={18} className="action-arrow" />
              </Link>

              <Link to="/navigator" className="action-card action-card-indigo">
                <div className="action-icon" style={{ background: 'rgba(99, 102, 241, 0.12)', color: 'var(--accent-indigo)' }}>
                  <Compass size={24} />
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
                    <h4 style={{ fontSize: '1rem' }}>Campus Navigator</h4>
                    <span className="tag" style={{ fontSize: '0.65rem', padding: '1px 6px' }}>Live Map</span>
                  </div>
                  <p className="muted" style={{ fontSize: '0.825rem' }}>Interactive map & foot directions</p>
                </div>
                <ChevronRight size={18} className="action-arrow" />
              </Link>

              <Link to="/timetable" className="action-card action-card-purple">
                <div className="action-icon" style={{ background: 'rgba(139, 92, 246, 0.12)', color: 'var(--accent-purple)' }}>
                  <Calendar size={24} />
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
                    <h4 style={{ fontSize: '1rem' }}>Weekly Timetable</h4>
                    <span className="tag tag-purple" style={{ fontSize: '0.65rem', padding: '1px 6px' }}>Schedule</span>
                  </div>
                  <p className="muted" style={{ fontSize: '0.825rem' }}>Course schedule & slot manager</p>
                </div>
                <ChevronRight size={18} className="action-arrow" />
              </Link>

              <Link to="/queries" className="action-card action-card-emerald">
                <div className="action-icon" style={{ background: 'rgba(16, 185, 129, 0.12)', color: 'var(--accent-emerald)' }}>
                  <MessageSquare size={24} />
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
                    <h4 style={{ fontSize: '1rem' }}>Community Query Wall</h4>
                    <span className="tag tag-emerald" style={{ fontSize: '0.65rem', padding: '1px 6px' }}>Q&A Forum</span>
                  </div>
                  <p className="muted" style={{ fontSize: '0.825rem' }}>Student questions & peer answers</p>
                </div>
                <ChevronRight size={18} className="action-arrow" />
              </Link>

              <Link to="/navigator" className="action-card action-card-amber">
                <div className="action-icon" style={{ background: 'rgba(245, 158, 11, 0.12)', color: 'var(--accent-amber)' }}>
                  <Utensils size={24} />
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
                    <h4 style={{ fontSize: '1rem' }}>Food & Hangouts</h4>
                    <span className="tag tag-amber" style={{ fontSize: '0.65rem', padding: '1px 6px' }}>Dining</span>
                  </div>
                  <p className="muted" style={{ fontSize: '0.825rem' }}>Locate food court & leisure areas</p>
                </div>
                <ChevronRight size={18} className="action-arrow" />
              </Link>
            </div>
          </div>

          {/* Right Sidebar Column Widgets */}
          <div>
            {/* Query Tracker Sidebar Card */}
            <div className="card">
              <div className="flex-between" style={{ marginBottom: '1rem' }}>
                <div className="flex-center" style={{ gap: '8px' }}>
                  <AlertCircle size={20} color="var(--accent-amber)" />
                  <h3>Your Queries</h3>
                </div>
                <span className="tag tag-amber">
                  {loading ? '...' : `${data?.openQueryCount || 0} Open`}
                </span>
              </div>

              <p className="muted" style={{ fontSize: '0.875rem', marginBottom: '1.25rem', lineHeight: '1.5' }}>
                {data?.openQueryCount
                  ? `You have ${data.openQueryCount} unanswered questions awaiting responses from peers.`
                  : 'All your submitted questions are answered! Ask a new question on the Query Wall anytime.'}
              </p>

              <Link to="/queries" style={{ textDecoration: 'none' }}>
                <button className="btn-secondary" style={{ width: '100%', justifyContent: 'center' }}>
                  Visit Query Wall <ChevronRight size={16} />
                </button>
              </Link>
            </div>

            {/* Recent Campus Discussions Preview */}
            <div className="card">
              <div className="flex-between" style={{ marginBottom: '1rem' }}>
                <h3>Campus Discussions</h3>
                <Link to="/queries" style={{ textDecoration: 'none' }}>
                  <span className="muted" style={{ fontSize: '0.8rem', color: 'var(--accent-indigo)', fontWeight: 600 }}>
                    View All
                  </span>
                </Link>
              </div>

              {!loading &&
                data?.recentQueries?.map((q) => (
                  <div
                    key={q._id}
                    style={{
                      padding: '0.75rem 0',
                      borderBottom: '1px solid var(--border-color)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                      <span className="tag" style={{ fontSize: '0.7rem' }}>
                        {q.tag}
                      </span>
                    </div>
                    <h4 style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-main)' }}>
                      {q.title}
                    </h4>
                  </div>
                ))}
            </div>

            {/* Navigator Shortcut Widget */}
            <div className="card card-glass" style={{ background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.08) 0%, rgba(16, 185, 129, 0.08) 100%), var(--bg-card)' }}>
              <div className="flex-center" style={{ gap: '8px', justifyContent: 'flex-start', marginBottom: '0.5rem' }}>
                <MapPin size={20} color="var(--accent-indigo)" />
                <h3>Campus Navigator</h3>
              </div>
              <p className="muted" style={{ fontSize: '0.85rem', marginBottom: '1rem' }}>
                Find shortest walking paths between CS block, mechanical block, library, and hostels.
              </p>
              <Link to="/navigator" style={{ textDecoration: 'none' }}>
                <button className="btn-primary" style={{ width: '100%' }}>
                  Launch Interactive Map
                </button>
              </Link>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}