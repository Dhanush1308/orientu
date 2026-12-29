import { useState, useEffect } from 'react';
import Header from '../components/Header';
import Modal from '../components/Modal';
import api from '../api/axios';
import {
  FlaskConical,
  CheckCircle,
  Circle,
  Download,
  ExternalLink,
  BookOpen,
  HelpCircle,
  Plus,
  ThumbsUp,
  MapPin,
  Sparkles,
  Search,
  Package,
  Layers,
  FileCode,
  ShieldCheck
} from 'lucide-react';

export default function PreLab() {
  const [labs, setLabs] = useState([]);
  const [selectedLabId, setSelectedLabId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('software'); // 'software' | 'items' | 'concepts' | 'tips'
  const [searchQuery, setSearchQuery] = useState('');

  // Checklist state stored in localStorage per subject
  const [checkedItems, setCheckedItems] = useState(() => {
    try {
      const saved = localStorage.getItem('orientu_prelab_checks');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Modal for adding a senior tip
  const [isTipModalOpen, setIsTipModalOpen] = useState(false);
  const [tipAuthor, setTipAuthor] = useState('');
  const [tipYear, setTipYear] = useState('3rd Year Student');
  const [tipText, setTipText] = useState('');
  const [submittingTip, setSubmittingTip] = useState(false);

  useEffect(() => {
    fetchLabs();
  }, []);

  const fetchLabs = async () => {
    setLoading(true);
    try {
      const res = await api.get('/prelab');
      setLabs(res.data);
      if (res.data.length > 0 && !selectedLabId) {
        setSelectedLabId(res.data[0]._id);
      }
    } catch (err) {
      setError('Unable to load laboratory subjects. Please check connection.');
    } finally {
      setLoading(false);
    }
  };

  const selectedLab = labs.find((l) => l._id === selectedLabId) || labs[0];

  const toggleCheck = (itemKey) => {
    const updated = {
      ...checkedItems,
      [itemKey]: !checkedItems[itemKey]
    };
    setCheckedItems(updated);
    localStorage.setItem('orientu_prelab_checks', JSON.stringify(updated));
  };

  // Calculate readiness percentage for current lab
  const getReadinessScore = (lab) => {
    if (!lab) return 0;
    const softwareKeys = (lab.software || []).map((s) => `${lab.code}-sw-${s.name}`);
    const itemKeys = (lab.physicalItems || []).map((i) => `${lab.code}-item-${i.name}`);
    const allKeys = [...softwareKeys, ...itemKeys];
    if (allKeys.length === 0) return 100;
    const completed = allKeys.filter((k) => checkedItems[k]).length;
    return Math.round((completed / allKeys.length) * 100);
  };

  const readinessScore = selectedLab ? getReadinessScore(selectedLab) : 0;

  const handleAddTip = async (e) => {
    e.preventDefault();
    if (!tipText.trim()) return;
    setSubmittingTip(true);
    try {
      const res = await api.post(`/prelab/${selectedLab._id}/tips`, {
        text: tipText,
        author: tipAuthor,
        year: tipYear
      });
      // Update state with updated subject
      setLabs((prev) => prev.map((l) => (l._id === res.data._id ? res.data : l)));
      setTipText('');
      setTipAuthor('');
      setIsTipModalOpen(false);
    } catch (err) {
      alert('Could not submit tip: ' + (err.response?.data?.message || err.message));
    } finally {
      setSubmittingTip(false);
    }
  };

  const filteredLabs = labs.filter(
    (l) =>
      l.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.department.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="app-viewport">
      <Header />
      <div className="container">
        
        {/* Hero Banner */}
        <div className="card card-hero" style={{ marginBottom: '1.75rem' }}>
          <div className="flex-between" style={{ flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <div style={{ display: 'flex', gap: '6px', marginBottom: '8px' }}>
                <span className="tag tag-indigo">
                  <FlaskConical size={13} /> Pre-Lab Readiness Hub
                </span>
                <span className="tag tag-purple">Faculty & Senior Contributed</span>
              </div>
              <h1 style={{ fontSize: '2rem', marginTop: '4px' }}>
                Laboratory Preparation & Checklist 🧪
              </h1>
              <p className="muted" style={{ fontSize: '1rem', marginTop: '4px', maxWidth: '680px' }}>
                Walk into Day 1 labs fully prepped. Install mandatory compilers/tools, get the right lab coats and hardware kits, and review viva concepts beforehand.
              </p>
            </div>

            {/* Quick Readiness Dial */}
            {selectedLab && (
              <div
                style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-md)',
                  padding: '1rem 1.5rem',
                  textAlign: 'center',
                  minWidth: 160
                }}
              >
                <span className="muted" style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.5px' }}>
                  LAB READINESS
                </span>
                <h2
                  style={{
                    fontSize: '2rem',
                    color: readinessScore >= 80 ? 'var(--accent-emerald)' : readinessScore >= 40 ? 'var(--accent-amber)' : 'var(--accent-indigo)',
                    margin: '4px 0'
                  }}
                >
                  {readinessScore}%
                </h2>
                <span className="tag" style={{ fontSize: '0.7rem' }}>
                  {readinessScore === 100 ? 'Fully Prepared 🎉' : `${readinessScore}% Items Done`}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Search & Subject Bar */}
        <div style={{ marginBottom: '1.5rem' }}>
          <div style={{ position: 'relative', marginBottom: '1rem', maxWidth: '450px' }}>
            <Search size={18} color="var(--text-muted)" style={{ position: 'absolute', left: 14, top: 13 }} />
            <input
              type="text"
              placeholder="Search lab course (e.g. Python, Physics, EEE)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ paddingLeft: '44px', marginBottom: 0 }}
            />
          </div>

          {/* Subject Tabs */}
          <div className="day-tabs" style={{ flexWrap: 'wrap' }}>
            {filteredLabs.map((l) => (
              <button
                key={l._id}
                onClick={() => setSelectedLabId(l._id)}
                className={`day-tab ${selectedLabId === l._id ? 'active' : ''}`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  background: selectedLabId === l._id ? 'var(--accent-indigo)' : 'var(--bg-card)',
                  color: selectedLabId === l._id ? '#ffffff' : 'var(--text-main)',
                  borderColor: selectedLabId === l._id ? 'var(--accent-indigo)' : 'var(--border-color)'
                }}
              >
                <FlaskConical size={15} />
                <span>{l.code}</span>
                <span style={{ opacity: 0.8, fontSize: '0.75rem', marginLeft: '2px' }}>
                  ({getReadinessScore(l)}%)
                </span>
              </button>
            ))}
          </div>
        </div>

        {loading && <p className="muted">Loading lab preparation details...</p>}
        {error && <div className="error">{error}</div>}

        {!loading && selectedLab && (
          <div className="grid-2col-main-side">
            
            {/* Main Preparation Area */}
            <div>
              {/* Lab Overview Header */}
              <div className="card" style={{ padding: '1.5rem', marginBottom: '1.25rem' }}>
                <div className="flex-between" style={{ flexWrap: 'wrap', gap: '0.75rem' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      <span className="tag tag-indigo" style={{ fontWeight: 700 }}>{selectedLab.code}</span>
                      <span className="muted" style={{ fontSize: '0.85rem' }}>{selectedLab.department}</span>
                    </div>
                    <h2 style={{ fontSize: '1.45rem' }}>{selectedLab.name}</h2>
                    <p className="muted" style={{ fontSize: '0.9rem', marginTop: '4px' }}>
                      {selectedLab.description}
                    </p>
                  </div>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1.5rem',
                    marginTop: '1rem',
                    paddingTop: '1rem',
                    borderTop: '1px solid var(--border-color)',
                    fontSize: '0.85rem',
                    flexWrap: 'wrap'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <MapPin size={16} color="var(--accent-indigo)" />
                    <span className="muted">Venue:</span>
                    <strong>{selectedLab.venue}</strong>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <ShieldCheck size={16} color="var(--accent-emerald)" />
                    <span className="muted">In-Charge:</span>
                    <strong>{selectedLab.facultyInCharge}</strong>
                  </div>
                </div>
              </div>

              {/* Sub-Tabs: Software / Equipment / Concepts / Senior Tips */}
              <div style={{ display: 'flex', gap: '8px', marginBottom: '1.25rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
                <button
                  onClick={() => setActiveTab('software')}
                  style={{
                    background: activeTab === 'software' ? 'rgba(99, 102, 241, 0.12)' : 'transparent',
                    color: activeTab === 'software' ? 'var(--accent-indigo)' : 'var(--text-muted)',
                    border: 'none',
                    padding: '0.5rem 1rem',
                    borderRadius: 'var(--radius-sm)',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <FileCode size={16} /> Software & Tools ({selectedLab.software?.length || 0})
                </button>

                <button
                  onClick={() => setActiveTab('items')}
                  style={{
                    background: activeTab === 'items' ? 'rgba(99, 102, 241, 0.12)' : 'transparent',
                    color: activeTab === 'items' ? 'var(--accent-indigo)' : 'var(--text-muted)',
                    border: 'none',
                    padding: '0.5rem 1rem',
                    borderRadius: 'var(--radius-sm)',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <Package size={16} /> Physical Items & Kit ({selectedLab.physicalItems?.length || 0})
                </button>

                <button
                  onClick={() => setActiveTab('concepts')}
                  style={{
                    background: activeTab === 'concepts' ? 'rgba(99, 102, 241, 0.12)' : 'transparent',
                    color: activeTab === 'concepts' ? 'var(--accent-indigo)' : 'var(--text-muted)',
                    border: 'none',
                    padding: '0.5rem 1rem',
                    borderRadius: 'var(--radius-sm)',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <BookOpen size={16} /> Viva Concepts ({selectedLab.concepts?.length || 0})
                </button>

                <button
                  onClick={() => setActiveTab('tips')}
                  style={{
                    background: activeTab === 'tips' ? 'rgba(99, 102, 241, 0.12)' : 'transparent',
                    color: activeTab === 'tips' ? 'var(--accent-indigo)' : 'var(--text-muted)',
                    border: 'none',
                    padding: '0.5rem 1rem',
                    borderRadius: 'var(--radius-sm)',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <Sparkles size={16} /> Senior Advice ({selectedLab.seniorTips?.length || 0})
                </button>
              </div>

              {/* Tab 1: Software Checklist */}
              {activeTab === 'software' && (
                <div>
                  {(!selectedLab.software || selectedLab.software.length === 0) ? (
                    <div className="card" style={{ textAlign: 'center', padding: '2rem' }}>
                      <p className="muted">No specific software installs required for this lab. All work is physical or equipment-based.</p>
                    </div>
                  ) : (
                    selectedLab.software.map((sw) => {
                      const itemKey = `${selectedLab.code}-sw-${sw.name}`;
                      const isDone = !!checkedItems[itemKey];

                      return (
                        <div
                          key={sw.name}
                          className="card"
                          style={{
                            padding: '1.25rem',
                            marginBottom: '1rem',
                            borderLeft: isDone ? '4px solid var(--accent-emerald)' : '4px solid var(--accent-indigo)',
                            background: isDone ? 'rgba(16, 185, 129, 0.03)' : 'var(--bg-card)'
                          }}
                        >
                          <div className="flex-between" style={{ alignItems: 'flex-start', gap: '1rem' }}>
                            <div style={{ display: 'flex', gap: '12px' }}>
                              <button
                                onClick={() => toggleCheck(itemKey)}
                                style={{
                                  background: 'transparent',
                                  border: 'none',
                                  cursor: 'pointer',
                                  padding: 0,
                                  color: isDone ? 'var(--accent-emerald)' : 'var(--text-muted)',
                                  marginTop: '2px'
                                }}
                              >
                                {isDone ? <CheckCircle size={22} /> : <Circle size={22} />}
                              </button>
                              <div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  <h4 style={{ fontSize: '1.05rem', textDecoration: isDone ? 'line-through' : 'none', opacity: isDone ? 0.75 : 1 }}>
                                    {sw.name}
                                  </h4>
                                  <span className="tag" style={{ fontSize: '0.7rem' }}>{sw.version}</span>
                                  {sw.isRequired ? (
                                    <span className="tag tag-rose" style={{ fontSize: '0.65rem' }}>Mandatory</span>
                                  ) : (
                                    <span className="tag" style={{ fontSize: '0.65rem' }}>Optional</span>
                                  )}
                                </div>
                                <p className="muted" style={{ fontSize: '0.85rem', marginTop: '6px', lineHeight: 1.5 }}>
                                  {sw.instructions}
                                </p>
                              </div>
                            </div>

                            {sw.downloadUrl && (
                              <a
                                href={sw.downloadUrl}
                                target="_blank"
                                rel="noreferrer"
                                style={{ textDecoration: 'none' }}
                              >
                                <button className="btn-secondary btn-small" style={{ gap: '6px', whiteSpace: 'nowrap' }}>
                                  <Download size={14} /> Download <ExternalLink size={12} />
                                </button>
                              </a>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              )}

              {/* Tab 2: Physical Items Checklist */}
              {activeTab === 'items' && (
                <div>
                  {selectedLab.physicalItems?.map((item) => {
                    const itemKey = `${selectedLab.code}-item-${item.name}`;
                    const isDone = !!checkedItems[itemKey];

                    return (
                      <div
                        key={item.name}
                        className="card"
                        style={{
                          padding: '1.25rem',
                          marginBottom: '1rem',
                          borderLeft: isDone ? '4px solid var(--accent-emerald)' : '4px solid var(--accent-purple)',
                          background: isDone ? 'rgba(16, 185, 129, 0.03)' : 'var(--bg-card)'
                        }}
                      >
                        <div className="flex-between" style={{ alignItems: 'flex-start', gap: '1rem' }}>
                          <div style={{ display: 'flex', gap: '12px' }}>
                            <button
                              onClick={() => toggleCheck(itemKey)}
                              style={{
                                background: 'transparent',
                                border: 'none',
                                cursor: 'pointer',
                                padding: 0,
                                color: isDone ? 'var(--accent-emerald)' : 'var(--text-muted)',
                                marginTop: '2px'
                              }}
                            >
                              {isDone ? <CheckCircle size={22} /> : <Circle size={22} />}
                            </button>
                            <div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <h4 style={{ fontSize: '1.05rem', textDecoration: isDone ? 'line-through' : 'none', opacity: isDone ? 0.75 : 1 }}>
                                  {item.name}
                                </h4>
                                {item.isRequired ? (
                                  <span className="tag tag-rose" style={{ fontSize: '0.65rem' }}>Strict Requirement</span>
                                ) : (
                                  <span className="tag" style={{ fontSize: '0.65rem' }}>Recommended</span>
                                )}
                              </div>
                              <p className="muted" style={{ fontSize: '0.85rem', marginTop: '6px' }}>
                                {item.details}
                              </p>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '8px', fontSize: '0.8rem', color: 'var(--accent-indigo)' }}>
                                <MapPin size={13} />
                                <span>Procurement: <strong>{item.whereToBuy}</strong></span>
                              </div>
                            </div>
                          </div>

                          <button
                            onClick={() => toggleCheck(itemKey)}
                            className={`btn-small ${isDone ? 'btn-secondary' : 'btn-primary'}`}
                          >
                            {isDone ? 'Purchased' : 'Mark Acquired'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Tab 3: Key Concepts & Viva Prep */}
              {activeTab === 'concepts' && (
                <div>
                  {selectedLab.concepts?.map((c, idx) => (
                    <div key={idx} className="card" style={{ padding: '1.25rem', marginBottom: '1rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                        <span className="tag tag-amber" style={{ fontSize: '0.7rem' }}>Concept #{idx + 1}</span>
                        <h4 style={{ fontSize: '1.1rem' }}>{c.title}</h4>
                      </div>
                      <p className="muted" style={{ fontSize: '0.9rem', marginBottom: '1rem', lineHeight: 1.5 }}>
                        {c.summary}
                      </p>

                      {c.vivaQuestions && c.vivaQuestions.length > 0 && (
                        <div
                          style={{
                            background: 'var(--bg-main)',
                            borderRadius: 'var(--radius-sm)',
                            padding: '1rem',
                            border: '1px solid var(--border-color)'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                            <HelpCircle size={15} color="var(--accent-amber)" />
                            <strong style={{ fontSize: '0.85rem' }}>Common Viva Questions Asked by Faculty:</strong>
                          </div>
                          <ul style={{ paddingLeft: '1.25rem', fontSize: '0.85rem', color: 'var(--text-main)', lineHeight: 1.6 }}>
                            {c.vivaQuestions.map((q, qIdx) => (
                              <li key={qIdx} style={{ marginBottom: '4px' }}>{q}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Tab 4: Senior Tips & Advice */}
              {activeTab === 'tips' && (
                <div>
                  <div className="flex-between" style={{ marginBottom: '1rem' }}>
                    <h3 style={{ fontSize: '1.1rem' }}>Senior Mentorship & Insider Advice</h3>
                    <button
                      onClick={() => setIsTipModalOpen(true)}
                      className="btn-primary btn-small"
                      style={{ gap: '6px' }}
                    >
                      <Plus size={15} /> Contribute a Tip
                    </button>
                  </div>

                  {selectedLab.seniorTips?.map((tip, idx) => (
                    <div key={idx} className="card" style={{ padding: '1.25rem', marginBottom: '1rem' }}>
                      <p style={{ fontSize: '0.95rem', lineHeight: 1.5, marginBottom: '0.75rem' }}>
                        "{tip.text}"
                      </p>
                      <div className="flex-between" style={{ fontSize: '0.8rem', borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div className="avatar-mini" style={{ width: 24, height: 24, fontSize: '0.7rem' }}>
                            {tip.author.charAt(0)}
                          </div>
                          <span><strong>{tip.author}</strong> ({tip.year})</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--accent-indigo)' }}>
                          <ThumbsUp size={14} />
                          <span>{tip.upvotes || 12} found helpful</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

            </div>

            {/* Right Sidebar: Lab Day Protocols & Quick Summary */}
            <div>
              <div className="card">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1rem' }}>
                  <ShieldCheck size={20} color="var(--accent-indigo)" />
                  <h3>Day 1 Lab Protocols</h3>
                </div>
                <div style={{ fontSize: '0.85rem', lineHeight: 1.6, color: 'var(--text-muted)' }}>
                  <p style={{ marginBottom: '0.75rem' }}>
                    • <strong>Dress Code:</strong> Closed-toe shoes & formal college dress code is strictly enforced in all university labs.
                  </p>
                  <p style={{ marginBottom: '0.75rem' }}>
                    • <strong>Observation Signoff:</strong> Faculty must sign your manual observation table before you start unrigging circuits or shutting down lab PCs.
                  </p>
                  <p style={{ marginBottom: '0.75rem' }}>
                    • <strong>Attendance:</strong> 100% lab attendance is mandatory. Missing one practical requires a makeup lab approval.
                  </p>
                </div>
              </div>

              <div className="card">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1rem' }}>
                  <Layers size={20} color="var(--accent-emerald)" />
                  <h3>All Registered Labs</h3>
                </div>
                {labs.map((l) => {
                  const score = getReadinessScore(l);
                  return (
                    <div
                      key={l._id}
                      onClick={() => setSelectedLabId(l._id)}
                      style={{
                        padding: '0.75rem',
                        borderRadius: 'var(--radius-sm)',
                        background: l._id === selectedLabId ? 'var(--bg-main)' : 'transparent',
                        border: '1px solid',
                        borderColor: l._id === selectedLabId ? 'var(--accent-indigo)' : 'transparent',
                        marginBottom: '0.5rem',
                        cursor: 'pointer',
                        transition: 'var(--transition-fast)'
                      }}
                    >
                      <div className="flex-between">
                        <div>
                          <strong style={{ fontSize: '0.9rem' }}>{l.code}</strong>
                          <p className="muted" style={{ fontSize: '0.75rem', maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {l.name}
                          </p>
                        </div>
                        <span className={`tag ${score === 100 ? 'tag-emerald' : ''}`} style={{ fontSize: '0.7rem' }}>
                          {score}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        )}

      </div>

      {/* Modal: Add Senior Tip */}
      <Modal
        isOpen={isTipModalOpen}
        onClose={() => setIsTipModalOpen(false)}
        title="Share Lab Advice / Tip"
      >
        <form onSubmit={handleAddTip}>
          <div>
            <label className="muted" style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>
              Your Name / Alias
            </label>
            <input
              type="text"
              placeholder="e.g. Rahul Sharma"
              value={tipAuthor}
              onChange={(e) => setTipAuthor(e.target.value)}
            />
          </div>

          <div>
            <label className="muted" style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>
              Year & Department
            </label>
            <input
              type="text"
              placeholder="e.g. 3rd Year CSE / ECE"
              value={tipYear}
              onChange={(e) => setTipYear(e.target.value)}
            />
          </div>

          <div>
            <label className="muted" style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: '6px' }}>
              Practical Advice / Viva Tip
            </label>
            <textarea
              rows={4}
              placeholder="What should freshers know about faculty expectations, time management, or common pitfalls?"
              value={tipText}
              onChange={(e) => setTipText(e.target.value)}
              required
            />
          </div>

          <div style={{ display: 'flex', gap: '10px', marginTop: '1rem' }}>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setIsTipModalOpen(false)}
              style={{ flex: 1 }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={submittingTip}
              style={{ flex: 1 }}
            >
              {submittingTip ? 'Posting...' : 'Post Advice'}
            </button>
          </div>
        </form>
      </Modal>

    </div>
  );
}
