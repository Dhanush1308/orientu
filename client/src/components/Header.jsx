import { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Compass,
  Home,
  MapPin,
  Calendar,
  MessageSquare,
  Sun,
  Moon,
  LogOut,
  FlaskConical,
  Users,
  FileText,
  Flame,
  User,
  AlertTriangle,
  Clock,
  BellRing
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

export default function Header() {
  const { user, logout } = useAuth();
  const [theme, setTheme] = useState(() => localStorage.getItem('orientu_theme') || 'light');
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [classAlert, setClassAlert] = useState(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('orientu_theme', theme);
  }, [theme]);

  // 5-Minute Pre-Class Alert Service
  useEffect(() => {
    const triggerAlert = (cls, minsLeft = 5, isTest = false) => {
      setClassAlert({ ...cls, minsLeft, isTest });

      // Native browser notification if enabled
      if ('Notification' in window && Notification.permission === 'granted') {
        try {
          new Notification(`Class Starting in ${minsLeft} min! ⏰`, {
            body: `You have ${cls.subject} at ${cls.startTime} (${cls.type || 'Lecture'}).`,
            icon: '/vite.svg'
          });
        } catch (e) { }
      }
    };

    const checkUpcomingClasses = async () => {
      const alertPref = localStorage.getItem('orientu_notif_class_alert');
      if (alertPref === 'false') return;

      const token = localStorage.getItem('orientu_token');
      if (!token) return;

      try {
        const res = await api.get('/timetable');
        const entries = res.data || [];
        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const now = new Date();
        const currentDay = dayNames[now.getDay()];
        const currentMins = now.getHours() * 60 + now.getMinutes();

        const todayClasses = entries.filter((e) => e.day === currentDay);
        for (const cls of todayClasses) {
          if (!cls.startTime) continue;
          const [h, m] = cls.startTime.split(':').map(Number);
          const classMins = h * 60 + m;
          const diff = classMins - currentMins;

          // Alert if class begins within 1 to 5 minutes
          if (diff > 0 && diff <= 5) {
            const alertKey = `orientu_dismissed_${cls._id || cls.subject}_${now.toDateString()}_${cls.startTime}`;
            if (!sessionStorage.getItem(alertKey)) {
              triggerAlert(cls, diff, false);
              break;
            }
          }
        }
      } catch (err) { }
    };

    checkUpcomingClasses();
    const interval = setInterval(checkUpcomingClasses, 30000);

    // Event listener for manual test alert from Profile
    const handleTestAlert = (e) => {
      triggerAlert(e.detail, 5, true);
    };
    window.addEventListener('orientu_test_class_alert', handleTestAlert);

    return () => {
      clearInterval(interval);
      window.removeEventListener('orientu_test_class_alert', handleTestAlert);
    };
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const getInitial = (name) => {
    return name ? name.charAt(0).toUpperCase() : 'U';
  };

  return (
    <>
      <header className="top-header">
        <div className="header-content">

          {/* Brand Logo */}
          <NavLink
            to="/dashboard"
            className="brand-logo"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              flex: '0 0 auto',
              minWidth: '220px',
              textDecoration: 'none',
              whiteSpace: 'nowrap',
            }}
          >
            <div
              className="brand-icon"
              style={{
                width: '42px',
                height: '42px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Compass size={24} />
            </div>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                gap: '3px',
                minWidth: 0,
              }}
            >
              <h2
                style={{
                  fontSize: '1.3rem',
                  fontWeight: 800,
                  lineHeight: 1.2,
                  letterSpacing: '-0.5px',
                  margin: 0,
                  color: 'var(--text-main)',
                }}
              >
                OrientU
              </h2>

              <span
                style={{
                  fontSize: '0.62rem',
                  fontWeight: 700,
                  lineHeight: 1.5,
                  letterSpacing: '0.65px',
                  color: 'var(--accent-indigo)',
                }}
              >
                FRESHER COMPANION PORTAL
              </span>
            </div>
          </NavLink>


          {/* Center Desktop Navigation Links */}
          <nav className="nav-links">
            <NavLink to="/dashboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Home size={16} />
              <span>Dashboard</span>
            </NavLink>

            <NavLink to="/navigator" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <MapPin size={16} />
              <span>Navigator</span>
            </NavLink>

            <NavLink to="/timetable" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Calendar size={16} />
              <span>Timetable</span>
            </NavLink>

            <NavLink to="/pre-lab" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <FlaskConical size={16} />
              <span>Pre-Lab</span>
            </NavLink>

            <NavLink to="/club-match" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Users size={16} />
              <span>Club Match</span>
            </NavLink>

            <NavLink to="/doc-tracker" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <FileText size={16} />
              <span>Doc Tracker</span>
            </NavLink>

            <NavLink to="/campus-pulse" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Flame size={16} />
              <span>Campus Pulse</span>
            </NavLink>

            <NavLink to="/queries" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <MessageSquare size={16} />
              <span>Query Wall</span>
            </NavLink>
          </nav>

          {/* Right User Controls */}
          <div className="user-profile-menu">
            <NavLink
              to="/profile"
              className="user-avatar-pill"
              style={{ textDecoration: 'none', color: 'inherit', cursor: 'pointer' }}
              title="View & Edit Student Profile"
            >
              <div className="avatar-mini">{getInitial(user?.name)}</div>
              <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                {user?.name ? user.name.split(' ')[0] : 'Profile'}
              </span>
            </NavLink>

            <button
              className="btn-icon"
              onClick={toggleTheme}
              title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode`}
            >
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>

            <button
              className="btn-icon"
              onClick={() => setShowLogoutModal(true)}
              title="Logout"
              style={{ color: 'var(--accent-rose)' }}
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </header>

      {/* 5-Minute Pre-Class Alert Banner */}
      {classAlert && (
        <div
          style={{
            background: 'linear-gradient(90deg, rgba(245,158,11,0.12) 0%, rgba(99,102,241,0.10) 100%)',
            borderBottom: '2px solid var(--accent-amber, #f59e0b)',
            padding: '0.8rem 1.5rem',
            boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
            animation: 'fadeIn 0.3s ease-out',
            position: 'relative',
            zIndex: 999
          }}
        >
          <div
            style={{
              maxWidth: '1200px',
              margin: '0 auto',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              flexWrap: 'wrap'
            }}
          >
            {/* Clock Icon */}
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: '50%',
                background: 'var(--accent-amber, #f59e0b)',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              <Clock size={20} />
            </div>

            {/* Alert Text */}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <span
                  style={{
                    background: 'rgba(245,158,11,0.15)',
                    color: '#b45309',
                    border: '1px solid rgba(245,158,11,0.4)',
                    borderRadius: '999px',
                    padding: '2px 10px',
                    fontSize: '0.72rem',
                    fontWeight: 800,
                    letterSpacing: '0.5px'
                  }}
                >
                  {classAlert.isTest ? 'TEST ALERT' : 'CLASS ALERT'}
                </span>
                <strong style={{ fontSize: '0.95rem', color: 'var(--text-main)' }}>
                  You have a class in {classAlert.minsLeft} minute{classAlert.minsLeft !== 1 ? 's' : ''}! ⏰
                </strong>
              </div>
              <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                <strong>{classAlert.subject}</strong> at <strong>{classAlert.startTime}</strong>
                {classAlert.type ? ` · ${classAlert.type}` : ''}
                {classAlert.venue ? ` · ${classAlert.venue}` : ''}
              </p>
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
              <NavLink to="/timetable" style={{ textDecoration: 'none' }}>
                <button
                  className="btn-secondary btn-small"
                  style={{ gap: '5px', display: 'flex', alignItems: 'center' }}
                >
                  <Calendar size={14} /> Timetable
                </button>
              </NavLink>

              <button
                onClick={() => {
                  if (classAlert._id) {
                    const now = new Date();
                    sessionStorage.setItem(
                      `orientu_dismissed_${classAlert._id}_${now.toDateString()}_${classAlert.startTime}`,
                      'true'
                    );
                  }
                  setClassAlert(null);
                }}
                style={{
                  background: 'transparent',
                  border: '1px solid var(--border-color)',
                  borderRadius: '8px',
                  padding: '0.35rem 0.65rem',
                  fontSize: '0.8rem',
                  cursor: 'pointer',
                  color: 'var(--text-muted)'
                }}
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Logout Confirmation Popup Modal */}
      {showLogoutModal && (
        <div className="modal-overlay" onClick={() => setShowLogoutModal(false)}>
          <div
            className="modal-content"
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: '380px',
              textAlign: 'center',
              padding: '2rem 1.75rem',
              borderRadius: '24px'
            }}
          >
            {/* Warning Icon Badge */}
            <div
              style={{
                width: 68,
                height: 68,
                borderRadius: '50%',
                background: 'rgba(239, 68, 68, 0.12)',
                color: '#dc2626',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1.25rem'
              }}
            >
              <AlertTriangle size={32} />
            </div>

            <h3 style={{ fontSize: '1.35rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--text-main)' }}>
              Are you sure you want to logout?
            </h3>

            <p className="muted" style={{ fontSize: '0.9rem', lineHeight: 1.5, marginBottom: '1.75rem' }}>
              You will need to sign in again to access your campus dashboard.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <button
                type="button"
                onClick={() => {
                  setShowLogoutModal(false);
                  logout();
                }}
                style={{
                  width: '100%',
                  padding: '0.85rem',
                  borderRadius: '12px',
                  background: '#dc2626',
                  color: '#ffffff',
                  border: 'none',
                  fontWeight: 700,
                  fontSize: '0.95rem',
                  cursor: 'pointer',
                  transition: 'opacity 0.2s'
                }}
                onMouseOver={(e) => (e.currentTarget.style.opacity = '0.9')}
                onMouseOut={(e) => (e.currentTarget.style.opacity = '1')}
              >
                Logout
              </button>

              <button
                type="button"
                onClick={() => setShowLogoutModal(false)}
                style={{
                  width: '100%',
                  padding: '0.85rem',
                  borderRadius: '12px',
                  background: 'var(--bg-main)',
                  color: 'var(--text-main)',
                  border: '1px solid var(--border-color)',
                  fontWeight: 600,
                  fontSize: '0.95rem',
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
