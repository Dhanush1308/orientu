import { useState, useEffect } from 'react';
import Header from '../components/Header';
import Modal from '../components/Modal';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import {
  User,
  Edit3,
  Settings,
  Bell,
  BellRing,
  Clock,
  HelpCircle,
  Info,
  ChevronRight,
  Plus,
  Trash2,
  CheckCircle2,
  Mail,
  Phone,
  Home,
  BookOpen,
  Award,
  Sparkles,
  ExternalLink
} from 'lucide-react';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toastMessage, setToastMessage] = useState('');

  // Modals state
  const [activeModal, setActiveModal] = useState(null); // 'edit' | 'account' | 'notifications' | 'privacy' | 'support' | 'about'
  
  // Edit profile form state
  const [editName, setEditName] = useState('');
  const [editYear, setEditYear] = useState('1st Year');
  const [editBranch, setEditBranch] = useState('Computer Science & Engineering');
  const [editRollNo, setEditRollNo] = useState('23MIS0431');
  const [editHostelBlock, setEditHostelBlock] = useState('Block D');
  const [editRoomNo, setEditRoomNo] = useState('412');
  const [editPhone, setEditPhone] = useState('');
  const [editBio, setEditBio] = useState('');
  const [customFields, setCustomFields] = useState([]);
  const [newKey, setNewKey] = useState('');
  const [newValue, setNewValue] = useState('');
  const [saving, setSaving] = useState(false);

  // Notification toggles
  const [notifClassAlert, setNotifClassAlert] = useState(() => {
    return localStorage.getItem('orientu_notif_class_alert') !== 'false';
  });
  const [notifDeadlines, setNotifDeadlines] = useState(true);
  const [notifEvents, setNotifEvents] = useState(true);
  const [notifQueries, setNotifQueries] = useState(false);

  const handleTestClassAlert = () => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
    window.dispatchEvent(
      new CustomEvent('orientu_test_class_alert', {
        detail: {
          _id: 'test-class-alert',
          subject: 'Problem Solving & Programming (Python)',
          startTime: '10:00 AM',
          type: 'Lab',
          venue: 'CS Block SJT 312'
        }
      })
    );
    showToast('5-Minute Class Alert triggered! ⏰');
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const res = await api.get('/auth/profile');
      setProfile(res.data);
      initFormFields(res.data);
    } catch (err) {
      // Fallback from auth context
      const fallback = {
        name: user?.name || 'Fresher Student',
        email: user?.email || 'student@vitstudent.ac.in',
        year: '1st Year',
        branch: 'Computer Science & Engineering',
        rollNo: '23MIS0431',
        hostelBlock: 'Block D',
        roomNo: '412',
        phone: '+91 98765 43210',
        bio: 'Fresher eager to learn web dev and robotics!',
        customFields: [
          { key: 'Proctor Name', value: 'Prof. Ananya Sharma' },
          { key: 'Blood Group', value: 'O+' }
        ]
      };
      setProfile(fallback);
      initFormFields(fallback);
    } finally {
      setLoading(false);
    }
  };

  const initFormFields = (p) => {
    setEditName(p.name || '');
    setEditYear(p.year || '1st Year');
    setEditBranch(p.branch || 'Computer Science & Engineering');
    setEditRollNo(p.rollNo || '23MIS0431');
    setEditHostelBlock(p.hostelBlock || 'Block D');
    setEditRoomNo(p.roomNo || '412');
    setEditPhone(p.phone || '');
    setEditBio(p.bio || '');
    setCustomFields(p.customFields ? [...p.customFields] : []);
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3500);
  };

  const handleAddCustomField = () => {
    if (!newKey.trim() || !newValue.trim()) return;
    setCustomFields([...customFields, { key: newKey.trim(), value: newValue.trim() }]);
    setNewKey('');
    setNewValue('');
  };

  const handleRemoveCustomField = (index) => {
    setCustomFields(customFields.filter((_, i) => i !== index));
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: editName,
        year: editYear,
        branch: editBranch,
        rollNo: editRollNo,
        hostelBlock: editHostelBlock,
        roomNo: editRoomNo,
        phone: editPhone,
        bio: editBio,
        customFields
      };

      const res = await api.put('/auth/profile', payload);
      setProfile(res.data);
      updateUser({ ...user, name: res.data.name });
      setActiveModal(null);
      showToast('Profile updated successfully!');
    } catch (err) {
      // Local fallback
      const updated = {
        ...profile,
        name: editName,
        year: editYear,
        branch: editBranch,
        rollNo: editRollNo,
        hostelBlock: editHostelBlock,
        roomNo: editRoomNo,
        phone: editPhone,
        bio: editBio,
        customFields
      };
      setProfile(updated);
      updateUser({ ...user, name: editName });
      setActiveModal(null);
      showToast('Profile saved locally!');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="app-viewport">
      <Header />

      <main className="container" style={{ maxWidth: '640px', padding: '2rem 1.25rem' }}>
        
        {/* Toast Notification */}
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

        {/* Top Header with Profile Title and Edit Icon */}
        <div className="flex-between" style={{ marginBottom: '1.75rem' }}>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-main)' }}>
            Profile
          </h1>
          <button
            onClick={() => setActiveModal('edit')}
            className="btn-icon"
            title="Edit Profile"
            style={{ color: 'var(--accent-indigo)', borderRadius: '50%' }}
          >
            <Edit3 size={20} />
          </button>
        </div>

        {/* Basic Student Info Card (NO profile picture as explicitly requested) */}
        <div
          className="card card-glass"
          style={{
            textAlign: 'center',
            padding: '2.25rem 1.5rem',
            borderRadius: '24px',
            marginBottom: '1.75rem',
            border: '1px solid var(--border-color)',
            background: 'var(--bg-card)'
          }}
        >
          {/* Student Name */}
          <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '0.35rem' }}>
            {profile?.name || user?.name || 'Fresher Student'}
          </h2>

          {/* Subtitle: Year · Branch */}
          <p className="muted" style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: '0.85rem' }}>
            {profile?.year || '1st Year'} · {profile?.branch || 'CSE'}
          </p>

          {/* Roll Number Pill Badge */}
          <div style={{ display: 'inline-flex', marginBottom: '1.25rem' }}>
            <span
              style={{
                background: 'rgba(99, 102, 241, 0.08)',
                color: 'var(--accent-indigo)',
                border: '1px solid rgba(99, 102, 241, 0.2)',
                borderRadius: '999px',
                padding: '0.45rem 1.25rem',
                fontSize: '0.875rem',
                fontWeight: 700,
                letterSpacing: '0.5px'
              }}
            >
              Roll No: {profile?.rollNo || '23MIS0431'}
            </span>
          </div>

          {/* Additional details row */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              gap: '1rem',
              flexWrap: 'wrap',
              fontSize: '0.85rem',
              color: 'var(--text-muted)',
              borderTop: '1px solid var(--border-color)',
              paddingTop: '1rem',
              marginTop: '0.5rem'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <Mail size={14} color="var(--accent-indigo)" />
              <span>{profile?.email || user?.email}</span>
            </div>

            {profile?.hostelBlock && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <Home size={14} color="var(--accent-emerald)" />
                <span>Hostel: {profile.hostelBlock} (Room {profile.roomNo})</span>
              </div>
            )}

            {profile?.phone && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <Phone size={14} color="var(--accent-amber)" />
                <span>{profile.phone}</span>
              </div>
            )}
          </div>

          {/* Custom Info Badges */}
          {profile?.customFields?.length > 0 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', flexWrap: 'wrap', marginTop: '1rem' }}>
              {profile.customFields.map((f, i) => (
                <span key={i} className="tag tag-indigo" style={{ fontSize: '0.75rem' }}>
                  {f.key}: <strong>{f.value}</strong>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Settings Navigation List (matching reference image) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          
          {/* Section 1: Profile & Account */}
          <div
            className="card"
            style={{
              padding: 0,
              borderRadius: '20px',
              overflow: 'hidden',
              marginBottom: 0
            }}
          >
            {/* Edit Profile */}
            <div
              onClick={() => setActiveModal('edit')}
              style={{
                display: 'flex',
                alignItems: 'center',
                padding: '1.15rem 1.25rem',
                borderBottom: '1px solid var(--border-color)',
                cursor: 'pointer',
                transition: 'var(--transition-fast)'
              }}
              className="action-card-row"
            >
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  background: 'rgba(99, 102, 241, 0.1)',
                  color: 'var(--accent-indigo)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: '1rem',
                  flexShrink: 0
                }}
              >
                <User size={22} />
              </div>
              <div style={{ flex: 1 }}>
                <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '2px' }}>Edit Profile</h4>
                <p className="muted" style={{ fontSize: '0.825rem' }}>Manage your personal and department information</p>
              </div>
              <ChevronRight size={18} color="var(--text-muted)" />
            </div>

            {/* Account Settings */}
            <div
              onClick={() => setActiveModal('account')}
              style={{
                display: 'flex',
                alignItems: 'center',
                padding: '1.15rem 1.25rem',
                cursor: 'pointer',
                transition: 'var(--transition-fast)'
              }}
              className="action-card-row"
            >
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  background: 'rgba(99, 102, 241, 0.1)',
                  color: 'var(--accent-indigo)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: '1rem',
                  flexShrink: 0
                }}
              >
                <Settings size={22} />
              </div>
              <div style={{ flex: 1 }}>
                <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '2px' }}>Account Settings</h4>
                <p className="muted" style={{ fontSize: '0.825rem' }}>University email, security, and authentication</p>
              </div>
              <ChevronRight size={18} color="var(--text-muted)" />
            </div>
          </div>

          {/* Section 2: Notifications */}
          <div
            className="card"
            style={{
              padding: 0,
              borderRadius: '20px',
              overflow: 'hidden',
              marginBottom: 0
            }}
          >
            {/* Notifications */}
            <div
              onClick={() => setActiveModal('notifications')}
              style={{
                display: 'flex',
                alignItems: 'center',
                padding: '1.15rem 1.25rem',
                cursor: 'pointer'
              }}
              className="action-card-row"
            >
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  background: 'rgba(99, 102, 241, 0.1)',
                  color: 'var(--accent-indigo)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: '1rem',
                  flexShrink: 0
                }}
              >
                <Bell size={22} />
              </div>
              <div style={{ flex: 1 }}>
                <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '2px' }}>Notifications</h4>
                <p className="muted" style={{ fontSize: '0.825rem' }}>Class reminders (5-min alerts) & campus deadlines</p>
              </div>
              <ChevronRight size={18} color="var(--text-muted)" />
            </div>
          </div>

          {/* Section 3: Help & About */}
          <div
            className="card"
            style={{
              padding: 0,
              borderRadius: '20px',
              overflow: 'hidden',
              marginBottom: 0
            }}
          >
            {/* Help & Support */}
            <div
              onClick={() => setActiveModal('support')}
              style={{
                display: 'flex',
                alignItems: 'center',
                padding: '1.15rem 1.25rem',
                borderBottom: '1px solid var(--border-color)',
                cursor: 'pointer'
              }}
            >
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  background: 'rgba(99, 102, 241, 0.1)',
                  color: 'var(--accent-indigo)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: '1rem',
                  flexShrink: 0
                }}
              >
                <HelpCircle size={22} />
              </div>
              <div style={{ flex: 1 }}>
                <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '2px' }}>Help & Support</h4>
                <p className="muted" style={{ fontSize: '0.825rem' }}>FAQs and emergency campus contacts</p>
              </div>
              <ChevronRight size={18} color="var(--text-muted)" />
            </div>

            {/* About OrientU */}
            <div
              onClick={() => setActiveModal('about')}
              style={{
                display: 'flex',
                alignItems: 'center',
                padding: '1.15rem 1.25rem',
                cursor: 'pointer'
              }}
            >
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  background: 'rgba(99, 102, 241, 0.1)',
                  color: 'var(--accent-indigo)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: '1rem',
                  flexShrink: 0
                }}
              >
                <Info size={22} />
              </div>
              <div style={{ flex: 1 }}>
                <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '2px' }}>About OrientU</h4>
                <p className="muted" style={{ fontSize: '0.825rem' }}>Portal version and fresher orientation handbook</p>
              </div>
              <ChevronRight size={18} color="var(--text-muted)" />
            </div>
          </div>

        </div>

      </main>

      {/* MODAL 1: EDIT PROFILE (Add & Remove Basic Info) */}
      <Modal
        isOpen={activeModal === 'edit'}
        onClose={() => setActiveModal(null)}
        title="Edit Student Information"
      >
        <form onSubmit={handleSaveProfile}>
          <div>
            <label className="muted" style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: '4px' }}>
              Full Name
            </label>
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <div>
              <label className="muted" style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: '4px' }}>
                Roll Number / Reg No
              </label>
              <input
                type="text"
                placeholder="e.g. 23MIS0431"
                value={editRollNo}
                onChange={(e) => setEditRollNo(e.target.value)}
              />
            </div>

            <div>
              <label className="muted" style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: '4px' }}>
                Academic Year
              </label>
              <input
                type="text"
                placeholder="e.g. 1st Year"
                value={editYear}
                onChange={(e) => setEditYear(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="muted" style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: '4px' }}>
              Department / Branch
            </label>
            <input
              type="text"
              placeholder="e.g. Computer Science & Engineering"
              value={editBranch}
              onChange={(e) => setEditBranch(e.target.value)}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <div>
              <label className="muted" style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: '4px' }}>
                Hostel Block
              </label>
              <input
                type="text"
                placeholder="e.g. Block D or Day Scholar"
                value={editHostelBlock}
                onChange={(e) => setEditHostelBlock(e.target.value)}
              />
            </div>

            <div>
              <label className="muted" style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: '4px' }}>
                Room Number
              </label>
              <input
                type="text"
                placeholder="e.g. 412"
                value={editRoomNo}
                onChange={(e) => setEditRoomNo(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="muted" style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: '4px' }}>
              Contact / WhatsApp Number
            </label>
            <input
              type="text"
              placeholder="+91 98765 43210"
              value={editPhone}
              onChange={(e) => setEditPhone(e.target.value)}
            />
          </div>

          {/* Add & Remove Custom Fields */}
          <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1rem', marginTop: '1rem' }}>
            <label className="muted" style={{ fontSize: '0.85rem', fontWeight: 700, display: 'block', marginBottom: '8px' }}>
              Custom Student Info Fields (Add or Remove)
            </label>

            {customFields.map((field, idx) => (
              <div key={idx} style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '8px' }}>
                <div style={{ flex: 1, padding: '0.5rem 0.75rem', background: 'var(--bg-main)', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem' }}>
                  <strong>{field.key}:</strong> {field.value}
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveCustomField(idx)}
                  className="btn-icon"
                  style={{ color: 'var(--accent-rose)', width: 34, height: 34 }}
                  title="Remove this info"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}

            {/* Input to add a new custom field */}
            <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
              <input
                type="text"
                placeholder="Field (e.g. Blood Group)"
                value={newKey}
                onChange={(e) => setNewKey(e.target.value)}
                style={{ flex: 1, marginBottom: 0, fontSize: '0.85rem' }}
              />
              <input
                type="text"
                placeholder="Value (e.g. B+)"
                value={newValue}
                onChange={(e) => setNewValue(e.target.value)}
                style={{ flex: 1, marginBottom: 0, fontSize: '0.85rem' }}
              />
              <button
                type="button"
                onClick={handleAddCustomField}
                className="btn-secondary btn-small"
                style={{ gap: '4px' }}
              >
                <Plus size={14} /> Add
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px', marginTop: '1.5rem' }}>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setActiveModal(null)}
              style={{ flex: 1 }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={saving}
              style={{ flex: 1 }}
            >
              {saving ? 'Saving Changes...' : 'Save Profile'}
            </button>
          </div>
        </form>
      </Modal>

      {/* MODAL 2: ACCOUNT SETTINGS */}
      <Modal
        isOpen={activeModal === 'account'}
        onClose={() => setActiveModal(null)}
        title="Account & Security"
      >
        <div>
          <div style={{ marginBottom: '1.25rem' }}>
            <span className="muted" style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: '4px' }}>
              OFFICIAL UNIVERSITY EMAIL
            </span>
            <div style={{ padding: '0.75rem', background: 'var(--bg-main)', borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <strong>{profile?.email || user?.email}</strong>
              <span className="tag tag-emerald">Verified</span>
            </div>
          </div>

          <div style={{ marginBottom: '1.25rem' }}>
            <span className="muted" style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: '4px' }}>
              AUTHENTICATION METHOD
            </span>
            <div style={{ padding: '0.75rem', background: 'var(--bg-main)', borderRadius: 'var(--radius-sm)' }}>
              Passwordless Instant Email OTP
            </div>
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <span className="muted" style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: '4px' }}>
              ORIENTATION ACCESS SESSION
            </span>
            <p className="muted" style={{ fontSize: '0.85rem', lineHeight: 1.5 }}>
              Active student session authenticated on campus portal. Access token is verified against server security keys.
            </p>
          </div>

          <button
            type="button"
            className="btn-secondary"
            onClick={() => setActiveModal(null)}
            style={{ width: '100%' }}
          >
            Close
          </button>
        </div>
      </Modal>

      {/* MODAL 3: NOTIFICATIONS */}
      <Modal
        isOpen={activeModal === 'notifications'}
        onClose={() => setActiveModal(null)}
        title="Notification Preferences"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
          {/* 5-Minute Pre-Class Alert — combined toggle + test button */}
          <div
            style={{
              background: 'rgba(99, 102, 241, 0.05)',
              border: '1px solid rgba(99, 102, 241, 0.2)',
              borderRadius: 'var(--radius-sm)',
              padding: '0.9rem 1rem'
            }}
          >
            {/* Top row: icon + title + checkbox */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Clock size={16} color="var(--accent-indigo)" />
              <strong style={{ color: 'var(--accent-indigo)', flex: 1 }}>5-Minute Pre-Class Alert</strong>
              <input
                type="checkbox"
                checked={notifClassAlert}
                onChange={(e) => {
                  setNotifClassAlert(e.target.checked);
                  localStorage.setItem('orientu_notif_class_alert', e.target.checked ? 'true' : 'false');
                }}
                style={{ width: 22, height: 22, margin: 0, cursor: 'pointer' }}
              />
            </div>

            {/* Description */}
            <p className="muted" style={{ fontSize: '0.8rem', margin: '6px 0 0' }}>
              Get an alert banner &amp; sound 5 minutes before each lecture/lab begins.
            </p>
          </div>

          <div className="flex-between">
            <div>
              <strong>Document Deadline Alerts</strong>
              <p className="muted" style={{ fontSize: '0.8rem' }}>Notify 48 hours before mandatory verification deadlines</p>
            </div>
            <input
              type="checkbox"
              checked={notifDeadlines}
              onChange={(e) => setNotifDeadlines(e.target.checked)}
              style={{ width: 20, height: 20, margin: 0 }}
            />
          </div>

          <div className="flex-between">
            <div>
              <strong>Campus Pulse Event Reminders</strong>
              <p className="muted" style={{ fontSize: '0.8rem' }}>Reminders for saved events 1 hour before start time</p>
            </div>
            <input
              type="checkbox"
              checked={notifEvents}
              onChange={(e) => setNotifEvents(e.target.checked)}
              style={{ width: 20, height: 20, margin: 0 }}
            />
          </div>

          <div className="flex-between">
            <div>
              <strong>Query Wall Answers</strong>
              <p className="muted" style={{ fontSize: '0.8rem' }}>Notify when a senior answers your question</p>
            </div>
            <input
              type="checkbox"
              checked={notifQueries}
              onChange={(e) => setNotifQueries(e.target.checked)}
              style={{ width: 20, height: 20, margin: 0 }}
            />
          </div>

          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              setActiveModal(null);
              showToast('Notification preferences saved!');
            }}
            style={{ marginTop: '0.5rem' }}
          >
            Save Preferences
          </button>
        </div>
      </Modal>

      {/* MODAL 5: HELP & SUPPORT */}
      <Modal
        isOpen={activeModal === 'support'}
        onClose={() => setActiveModal(null)}
        title="Fresher Help & Emergency Contacts"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', fontSize: '0.875rem' }}>
          <div style={{ padding: '0.75rem', background: 'var(--bg-main)', borderRadius: 'var(--radius-sm)' }}>
            <strong>🚨 Campus 24/7 Security Helpline:</strong>
            <p className="muted" style={{ marginTop: '2px' }}>0416-220-2100 / Intercom: 100</p>
          </div>
          <div style={{ padding: '0.75rem', background: 'var(--bg-main)', borderRadius: 'var(--radius-sm)' }}>
            <strong>🏥 Campus Health Centre & Ambulance:</strong>
            <p className="muted" style={{ marginTop: '2px' }}>0416-220-2222 (Available 24 hours)</p>
          </div>
          <div style={{ padding: '0.75rem', background: 'var(--bg-main)', borderRadius: 'var(--radius-sm)' }}>
            <strong>🛡️ National Anti-Ragging Toll Free:</strong>
            <p className="muted" style={{ marginTop: '2px' }}>1800-180-5522 (antiragging.in)</p>
          </div>
          <div style={{ padding: '0.75rem', background: 'var(--bg-main)', borderRadius: 'var(--radius-sm)' }}>
            <strong>🎓 Office of Student Welfare (OSW):</strong>
            <p className="muted" style={{ marginTop: '2px' }}>studentwelfare@vitstudent.ac.in</p>
          </div>
          <button type="button" className="btn-primary" onClick={() => setActiveModal(null)} style={{ marginTop: '0.5rem' }}>
            Got It
          </button>
        </div>
      </Modal>

      {/* MODAL 6: ABOUT ORIENTU */}
      <Modal
        isOpen={activeModal === 'about'}
        onClose={() => setActiveModal(null)}
        title="About OrientU"
      >
        <div style={{ textAlign: 'center', padding: '0.5rem' }}>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '4px' }}>OrientU — Fresher Orientation Hub</h3>
          <p className="muted" style={{ fontSize: '0.85rem', marginBottom: '1rem' }}>Version 2.0 (Campus Edition)</p>
          <p className="muted" style={{ fontSize: '0.9rem', lineHeight: 1.6, marginBottom: '1.25rem', textAlign: 'left' }}>
            OrientU is dedicated to solving the challenges faced by first-year college freshers. It combines indoor campus wayfinding, schedule management, pre-lab preparation, club matching, and document tracking into a unified orientation companion.
          </p>
          <button type="button" className="btn-secondary" onClick={() => setActiveModal(null)} style={{ width: '100%' }}>
            Close
          </button>
        </div>
      </Modal>

    </div>
  );
}
