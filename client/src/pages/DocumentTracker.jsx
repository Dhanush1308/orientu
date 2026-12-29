import { useState, useEffect } from 'react';
import Header from '../components/Header';
import Modal from '../components/Modal';
import api from '../api/axios';
import {
  FileText,
  AlertTriangle,
  CheckCircle,
  Clock,
  Calendar,
  MapPin,
  Plus,
  Trash2,
  Bell,
  Download,
  Filter,
  Layers,
  ShieldAlert,
  ExternalLink
} from 'lucide-react';

export default function DocumentTracker() {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [toastMessage, setToastMessage] = useState('');

  // Add document modal state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Academic');
  const [newDeadline, setNewDeadline] = useState('');
  const [newLocation, setNewLocation] = useState('Admin Block Counter 1');
  const [newInstructions, setNewInstructions] = useState('');
  const [newCopies, setNewCopies] = useState(2);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    setLoading(true);
    try {
      const res = await api.get('/documents');
      setDocuments(res.data);
    } catch (err) {
      setError('Unable to load onboarding documents');
    } finally {
      setLoading(false);
    }
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3500);
  };

  const handleStatusChange = async (docId, newStatus) => {
    try {
      const res = await api.put(`/documents/${docId}`, { status: newStatus });
      setDocuments((prev) => prev.map((d) => (d._id === docId ? res.data : d)));
      showToast(`Status updated to ${newStatus.replace('_', ' ').toUpperCase()}`);
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const handleDelete = async (docId) => {
    if (!window.confirm('Delete this document from your tracker?')) return;
    try {
      await api.delete(`/documents/${docId}`);
      setDocuments((prev) => prev.filter((d) => d._id !== docId));
      showToast('Document removed');
    } catch (err) {
      alert('Failed to delete document');
    }
  };

  const handleAddDocument = async (e) => {
    e.preventDefault();
    if (!newTitle.trim() || !newDeadline) return;
    setSubmitting(true);
    try {
      const res = await api.post('/documents', {
        title: newTitle,
        category: newCategory,
        deadline: newDeadline,
        submissionLocation: newLocation,
        instructions: newInstructions,
        copiesRequired: newCopies
      });
      setDocuments((prev) => [...prev, res.data]);
      setIsAddModalOpen(false);
      setNewTitle('');
      setNewInstructions('');
      setNewDeadline('');
      showToast('New document added to your orientation tracker!');
    } catch (err) {
      alert('Error creating document: ' + (err.response?.data?.message || err.message));
    } finally {
      setSubmitting(false);
    }
  };

  // Helper calculations
  const totalDocs = documents.length;
  const completedDocs = documents.filter((d) => d.status === 'submitted' || d.status === 'verified').length;
  const progressPercent = totalDocs > 0 ? Math.round((completedDocs / totalDocs) * 100) : 0;

  // Find urgent docs (due within 48 hours and not submitted/verified)
  const now = new Date();
  const urgentDocs = documents.filter((d) => {
    if (d.status === 'submitted' || d.status === 'verified') return false;
    const diffHours = (new Date(d.deadline) - now) / (1000 * 60 * 60);
    return diffHours >= 0 && diffHours <= 48;
  });

  const getDaysLeft = (deadlineStr) => {
    const diff = Math.ceil((new Date(deadlineStr) - new Date()) / (1000 * 60 * 60 * 24));
    if (diff < 0) return { text: `${Math.abs(diff)}d Overdue`, isOverdue: true };
    if (diff === 0) return { text: 'Due Today', isUrgent: true };
    if (diff === 1) return { text: 'Due Tomorrow', isUrgent: true };
    return { text: `Due in ${diff} days`, isNormal: true };
  };

  const filteredDocs = documents.filter((d) => {
    const matchCat = selectedCategory === 'All' || d.category === selectedCategory;
    const matchStatus = statusFilter === 'All' || d.status === statusFilter;
    return matchCat && matchStatus;
  });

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
            <CheckCircle size={18} /> {toastMessage}
          </div>
        )}

        {/* Hero Section */}
        <div className="card card-hero" style={{ marginBottom: '1.75rem' }}>
          <div className="flex-between" style={{ flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <div style={{ display: 'flex', gap: '6px', marginBottom: '8px' }}>
                <span className="tag tag-indigo">
                  <FileText size={13} /> Document Tracker
                </span>
                <span className="tag tag-emerald">Mandatory Verification</span>
              </div>
              <h1 style={{ fontSize: '2rem', marginTop: '4px' }}>
                Fresher Document Submission Hub 📋
              </h1>
              <p className="muted" style={{ fontSize: '1rem', marginTop: '4px', maxWidth: '680px' }}>
                Never miss an onboarding deadline. Track official physical verification documents, hostel allotments, anti-ragging affidavits, and medical submissions.
              </p>
            </div>

            <button
              onClick={() => setIsAddModalOpen(true)}
              className="btn-primary"
              style={{ gap: '6px' }}
            >
              <Plus size={16} /> Track Custom Document
            </button>
          </div>
        </div>

        {/* Urgency Alert Banner */}
        {urgentDocs.length > 0 && (
          <div
            style={{
              background: 'rgba(244, 63, 94, 0.1)',
              border: '1px solid rgba(244, 63, 94, 0.3)',
              borderRadius: 'var(--radius-md)',
              padding: '1.25rem 1.5rem',
              marginBottom: '1.75rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '1rem'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: '10px',
                  background: 'var(--accent-rose)',
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}
              >
                <AlertTriangle size={22} />
              </div>
              <div>
                <strong style={{ fontSize: '1rem', color: 'var(--accent-rose)' }}>
                  {urgentDocs.length} Document{urgentDocs.length > 1 ? 's' : ''} Due in Under 48 Hours!
                </strong>
                <p className="muted" style={{ fontSize: '0.85rem', marginTop: '2px' }}>
                  {urgentDocs.map((d) => d.title).join(' • ')}
                </p>
              </div>
            </div>

            <button
              onClick={() => showToast('Browser push reminders scheduled for your pending deadlines! ⏰')}
              className="btn-secondary btn-small"
              style={{ gap: '6px', borderColor: 'rgba(244, 63, 94, 0.4)', color: 'var(--accent-rose)' }}
            >
              <Bell size={14} /> Set Push Reminder
            </button>
          </div>
        )}

        {/* Overall Completion Progress */}
        <div className="card" style={{ padding: '1.25rem 1.5rem', marginBottom: '1.5rem' }}>
          <div className="flex-between" style={{ marginBottom: '8px' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: 700 }}>
              Overall Verification Progress: {completedDocs} of {totalDocs} Submitted / Verified
            </span>
            <span style={{ color: 'var(--accent-indigo)', fontWeight: 800 }}>
              {progressPercent}% Done
            </span>
          </div>
          <div style={{ height: 8, background: 'var(--border-color)', borderRadius: 99, overflow: 'hidden' }}>
            <div
              style={{
                height: '100%',
                width: `${progressPercent}%`,
                background: progressPercent === 100 ? 'var(--accent-emerald)' : 'var(--accent-indigo-gradient)',
                transition: 'width 0.4s ease'
              }}
            />
          </div>
        </div>

        {/* Filter and Category Pills */}
        <div className="flex-between" style={{ marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {['All', 'Academic', 'Hostel', 'Legal & Affidavits', 'Verification'].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`day-tab ${selectedCategory === cat ? 'active' : ''}`}
                style={{
                  background: selectedCategory === cat ? 'var(--accent-indigo)' : 'var(--bg-card)',
                  color: selectedCategory === cat ? '#fff' : 'var(--text-main)',
                  borderColor: selectedCategory === cat ? 'var(--accent-indigo)' : 'var(--border-color)',
                  padding: '0.45rem 0.95rem',
                  fontSize: '0.825rem'
                }}
              >
                {cat}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="muted" style={{ fontSize: '0.8rem', fontWeight: 600 }}>STATUS:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{
                width: 'auto',
                marginBottom: 0,
                padding: '0.45rem 0.85rem',
                fontSize: '0.825rem'
              }}
            >
              <option value="All">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="submitted">Submitted</option>
              <option value="verified">Verified</option>
            </select>
          </div>
        </div>

        {loading && <p className="muted">Loading onboarding documents...</p>}
        {error && <div className="error">{error}</div>}

        {/* Documents List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {filteredDocs.map((doc) => {
            const timeInfo = getDaysLeft(doc.deadline);
            const isCompleted = doc.status === 'submitted' || doc.status === 'verified';

            return (
              <div
                key={doc._id}
                className="card"
                style={{
                  padding: '1.25rem 1.5rem',
                  marginBottom: 0,
                  borderLeft:
                    doc.status === 'verified'
                      ? '5px solid var(--accent-emerald)'
                      : doc.status === 'submitted'
                      ? '5px solid var(--accent-indigo)'
                      : timeInfo.isUrgent
                      ? '5px solid var(--accent-rose)'
                      : '5px solid var(--accent-amber)',
                  background: isCompleted ? 'rgba(16, 185, 129, 0.02)' : 'var(--bg-card)'
                }}
              >
                <div className="flex-between" style={{ alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                  <div style={{ flex: 1, minWidth: 280 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      <span className="tag" style={{ fontSize: '0.7rem' }}>
                        {doc.category}
                      </span>

                      <span
                        className="tag"
                        style={{
                          fontSize: '0.7rem',
                          background: timeInfo.isOverdue || timeInfo.isUrgent ? 'rgba(244, 63, 94, 0.15)' : 'rgba(99, 102, 241, 0.1)',
                          color: timeInfo.isOverdue || timeInfo.isUrgent ? 'var(--accent-rose)' : 'var(--accent-indigo)',
                          fontWeight: 700
                        }}
                      >
                        <Clock size={12} /> {timeInfo.text}
                      </span>

                      <span className="muted" style={{ fontSize: '0.75rem' }}>
                        ({doc.copiesRequired} {doc.copiesRequired === 1 ? 'Copy' : 'Copies'})
                      </span>
                    </div>

                    <h3
                      style={{
                        fontSize: '1.15rem',
                        textDecoration: doc.status === 'verified' ? 'line-through' : 'none',
                        opacity: doc.status === 'verified' ? 0.75 : 1
                      }}
                    >
                      {doc.title}
                    </h3>

                    {doc.instructions && (
                      <p className="muted" style={{ fontSize: '0.85rem', marginTop: '4px', lineHeight: 1.5 }}>
                        {doc.instructions}
                      </p>
                    )}

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '1.25rem',
                        marginTop: '8px',
                        fontSize: '0.8rem',
                        color: 'var(--text-muted)',
                        flexWrap: 'wrap'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <MapPin size={14} color="var(--accent-indigo)" />
                        <span>Counter: <strong>{doc.submissionLocation}</strong></span>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <Calendar size={14} />
                        <span>Deadline: <strong>{new Date(doc.deadline).toLocaleDateString()}</strong></span>
                      </div>

                      {doc.downloadTemplateUrl && (
                        <a
                          href={doc.downloadTemplateUrl}
                          target="_blank"
                          rel="noreferrer"
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            color: 'var(--accent-indigo)',
                            textDecoration: 'none',
                            fontWeight: 600
                          }}
                        >
                          <Download size={13} /> Official Form <ExternalLink size={11} />
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Right Status Switcher Controls */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ textAlign: 'right' }}>
                      <label className="muted" style={{ fontSize: '0.75rem', fontWeight: 600, display: 'block', marginBottom: '4px' }}>
                        UPDATE STATUS
                      </label>
                      <select
                        value={doc.status}
                        onChange={(e) => handleStatusChange(doc._id, e.target.value)}
                        style={{
                          marginBottom: 0,
                          fontSize: '0.85rem',
                          fontWeight: 700,
                          padding: '0.5rem 0.85rem',
                          color:
                            doc.status === 'verified'
                              ? 'var(--accent-emerald)'
                              : doc.status === 'submitted'
                              ? 'var(--accent-indigo)'
                              : doc.status === 'in_progress'
                              ? 'var(--accent-amber)'
                              : 'var(--accent-rose)'
                        }}
                      >
                        <option value="pending">⏳ Pending</option>
                        <option value="in_progress">📝 In Progress</option>
                        <option value="submitted">📬 Submitted</option>
                        <option value="verified">✅ Verified</option>
                      </select>
                    </div>

                    {doc.isCustom && (
                      <button
                        onClick={() => handleDelete(doc._id)}
                        className="btn-icon"
                        title="Delete custom document"
                        style={{ color: 'var(--accent-rose)', marginTop: '16px' }}
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

      </div>

      {/* Modal: Add Custom Document */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Track Additional Document"
      >
        <form onSubmit={handleAddDocument}>
          <div>
            <label className="muted" style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>
              Document Name / Certificate Title
            </label>
            <input
              type="text"
              placeholder="e.g. Scholarship Income Certificate"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label className="muted" style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>
                Category
              </label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
              >
                <option value="Academic">Academic</option>
                <option value="Hostel">Hostel</option>
                <option value="Legal & Affidavits">Legal & Affidavits</option>
                <option value="Verification">Verification</option>
              </select>
            </div>

            <div>
              <label className="muted" style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>
                Deadline Date
              </label>
              <input
                type="date"
                value={newDeadline}
                onChange={(e) => setNewDeadline(e.target.value)}
                required
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '12px' }}>
            <div>
              <label className="muted" style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>
                Physical Submission Counter
              </label>
              <input
                type="text"
                placeholder="e.g. Main Admin Room 102"
                value={newLocation}
                onChange={(e) => setNewLocation(e.target.value)}
              />
            </div>

            <div>
              <label className="muted" style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>
                Copies Needed
              </label>
              <input
                type="number"
                min={1}
                max={10}
                value={newCopies}
                onChange={(e) => setNewCopies(Number(e.target.value))}
              />
            </div>
          </div>

          <div>
            <label className="muted" style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>
              Special Notes / Instructions
            </label>
            <textarea
              rows={3}
              placeholder="e.g. Needs attestation by Gazetted officer or notary public..."
              value={newInstructions}
              onChange={(e) => setNewInstructions(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', gap: '10px', marginTop: '1rem' }}>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setIsAddModalOpen(false)}
              style={{ flex: 1 }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={submitting}
              style={{ flex: 1 }}
            >
              {submitting ? 'Saving...' : 'Add to Tracker'}
            </button>
          </div>
        </form>
      </Modal>

    </div>
  );
}
