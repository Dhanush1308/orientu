import { useEffect, useState, useMemo } from 'react';
import { MessageSquare, Plus, Search, ThumbsUp, CheckCircle, MessageCircle, Send, Sparkles, BookOpen, ShieldAlert } from 'lucide-react';
import api from '../api/axios';
import Header from '../components/Header';
import Modal from '../components/Modal';

export default function QueryWall() {
  const [queries, setQueries] = useState([]);
  const [form, setForm] = useState({ title: '', description: '', tag: 'general' });
  const [expanded, setExpanded] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [activeTag, setActiveTag] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [upvotes, setUpvotes] = useState({});

  const load = () => api.get('/queries').then((res) => setQueries(res.data));

  useEffect(() => {
    load();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/queries', form);
      setForm({ title: '', description: '', tag: 'general' });
      setIsModalOpen(false);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not post query');
    }
  };

  const handleReply = async (id) => {
    if (!replyText.trim()) return;
    await api.post(`/queries/${id}/replies`, { text: replyText });
    setReplyText('');
    load();
  };

  const handleResolve = async (id) => {
    await api.patch(`/queries/${id}/resolve`);
    load();
  };

  const handleUpvote = (id) => {
    setUpvotes((prev) => ({
      ...prev,
      [id]: (prev[id] || 0) + 1,
    }));
  };

  // Filter queries based on search query and active category chip
  const filteredQueries = useMemo(() => {
    return queries.filter((q) => {
      const matchesSearch =
        q.title.toLowerCase().includes(search.toLowerCase()) ||
        q.description.toLowerCase().includes(search.toLowerCase());
      const matchesTag = activeTag === 'all' || q.tag.toLowerCase() === activeTag.toLowerCase();
      return matchesSearch && matchesTag;
    });
  }, [queries, search, activeTag]);

  return (
    <div className="app-viewport">
      <Header />

      <main className="container">
        {/* Header Title & Action Bar */}
        <div className="flex-between" style={{ marginBottom: '1.5rem' }}>
          <div>
            <h1>Student Query Wall</h1>
            <p className="muted" style={{ fontSize: '1rem', marginTop: '2px' }}>
              Ask campus questions, exchange syllabus tips, and get peer answers.
            </p>
          </div>

          <button
            className="btn-primary"
            onClick={() => setIsModalOpen(true)}
            style={{ gap: '6px' }}
          >
            <Plus size={18} /> Ask a Question
          </button>
        </div>

        {/* 2-Column Desktop Grid Layout */}
        <div className="grid-2col-main-side">
          
          {/* Main Feed Column */}
          <div>
            {/* Search Input Bar */}
            <div style={{ position: 'relative', marginBottom: '1rem' }}>
              <Search
                size={18}
                color="var(--text-muted)"
                style={{ position: 'absolute', left: 14, top: 13 }}
              />
              <input
                type="text"
                placeholder="Search campus discussions, questions, or subjects..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ paddingLeft: '42px', marginBottom: 0 }}
              />
            </div>

            {/* Category Tag Chips */}
            <div className="day-tabs" style={{ marginBottom: '1.5rem' }}>
              {['all', 'general', 'academics', 'hostel', 'labs'].map((tag) => (
                <div
                  key={tag}
                  className={`day-tab ${activeTag === tag ? 'active' : ''}`}
                  onClick={() => setActiveTag(tag)}
                  style={{ textTransform: 'capitalize' }}
                >
                  {tag}
                </div>
              ))}
            </div>

            {/* Query List */}
            {filteredQueries.length === 0 ? (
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
                  <Sparkles size={28} />
                </div>
                <h3>No campus questions found</h3>
                <p className="muted" style={{ fontSize: '0.95rem', marginTop: '4px', marginBottom: '1.5rem' }}>
                  Be the first to start a topic or ask a question for your peers.
                </p>
                <button className="btn-secondary" onClick={() => setIsModalOpen(true)} style={{ width: 'auto' }}>
                  <Plus size={16} /> Post a Question
                </button>
              </div>
            ) : (
              filteredQueries.map((q) => {
                const upvoteCount = (upvotes[q._id] || 0) + (q.replies?.length || 0) + 1;
                const isResolved = q.status === 'resolved';

                return (
                  <div key={q._id} className="card card-glass" style={{ marginBottom: '1.25rem' }}>
                    <div className="flex-between" style={{ marginBottom: '0.75rem' }}>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <span className="tag">{q.tag}</span>
                        <span className={`tag ${isResolved ? 'tag-emerald' : 'tag-amber'}`}>
                          {isResolved ? 'Resolved' : 'Open'}
                        </span>
                      </div>

                      <button
                        className="btn-secondary btn-small"
                        onClick={() => handleUpvote(q._id)}
                        style={{ padding: '4px 10px', gap: '6px', fontSize: '0.8rem' }}
                      >
                        <ThumbsUp size={14} color="var(--accent-indigo)" /> {upvoteCount} Upvotes
                      </button>
                    </div>

                    <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>{q.title}</h3>
                    <p style={{ fontSize: '0.95rem', color: 'var(--text-main)', marginBottom: '1.25rem', lineHeight: '1.6' }}>
                      {q.description}
                    </p>

                    <div className="flex-between" style={{ borderTop: '1px solid var(--border-color)', paddingTop: '0.85rem' }}>
                      <div className="flex-center" style={{ gap: '8px' }}>
                        <div
                          className="flex-center"
                          style={{
                            width: 28,
                            height: 28,
                            borderRadius: '50%',
                            background: 'rgba(99, 102, 241, 0.15)',
                            color: 'var(--accent-indigo)',
                            fontSize: '0.8rem',
                            fontWeight: 700,
                          }}
                        >
                          {q.authorName ? q.authorName.charAt(0) : 'U'}
                        </div>
                        <span className="muted" style={{ fontSize: '0.85rem' }}>
                          Asked by <strong style={{ color: 'var(--text-main)' }}>{q.authorName || 'Student'}</strong>
                        </span>
                      </div>

                      <div style={{ display: 'flex', gap: '10px' }}>
                        {!isResolved && (
                          <button
                            className="btn-secondary btn-small"
                            onClick={() => handleResolve(q._id)}
                            style={{ fontSize: '0.8rem', gap: '4px' }}
                          >
                            <CheckCircle size={14} color="var(--accent-emerald)" /> Mark Resolved
                          </button>
                        )}

                        <button
                          className="btn-secondary btn-small"
                          onClick={() => setExpanded(expanded === q._id ? null : q._id)}
                          style={{ fontSize: '0.8rem', gap: '4px' }}
                        >
                          <MessageCircle size={14} /> {q.replies?.length || 0} Answers
                        </button>
                      </div>
                    </div>

                    {/* Expandable Reply Thread */}
                    {expanded === q._id && (
                      <div
                        style={{
                          marginTop: '1.25rem',
                          paddingTop: '1rem',
                          borderTop: '1px dashed var(--border-color)',
                          animation: 'fadeIn 0.25s ease-out',
                        }}
                      >
                        <h4 style={{ fontSize: '0.9rem', marginBottom: '0.75rem', color: 'var(--text-muted)' }}>
                          COMMUNITY ANSWERS ({q.replies?.length || 0})
                        </h4>

                        {q.replies?.length === 0 ? (
                          <p className="muted" style={{ fontSize: '0.85rem', marginBottom: '1rem' }}>
                            No replies submitted yet. Share your knowledge!
                          </p>
                        ) : (
                          q.replies?.map((r, i) => (
                            <div
                              key={i}
                              style={{
                                background: 'var(--bg-main)',
                                padding: '0.75rem 1rem',
                                borderRadius: 'var(--radius-sm)',
                                marginBottom: '0.65rem',
                              }}
                            >
                              <span style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--accent-indigo)' }}>
                                {r.authorName}:
                              </span>{' '}
                              <span style={{ fontSize: '0.9rem' }}>{r.text}</span>
                            </div>
                          ))
                        )}

                        {/* Reply Input Form */}
                        <div style={{ display: 'flex', gap: '10px', marginTop: '1rem' }}>
                          <input
                            placeholder="Write a clear, helpful answer..."
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            style={{ marginBottom: 0 }}
                          />
                          <button
                            className="btn-primary"
                            onClick={() => handleReply(q._id)}
                            style={{ padding: '0 1.25rem', width: 'auto' }}
                          >
                            <Send size={16} /> Submit
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Right Sidebar */}
          <div>
            {/* Ask Question Banner */}
            <div className="card card-hero" style={{ marginBottom: '1.5rem' }}>
              <h3 style={{ marginBottom: '0.5rem' }}>Have a question?</h3>
              <p className="muted" style={{ fontSize: '0.875rem', marginBottom: '1.25rem', lineHeight: '1.5' }}>
                Post your doubts regarding academics, lab schedules, hostel facilities, or campus events.
              </p>
              <button className="btn-primary" onClick={() => setIsModalOpen(true)} style={{ width: '100%' }}>
                <Plus size={16} /> Post a Question
              </button>
            </div>

            {/* Community Guidelines */}
            <div className="card">
              <div className="flex-center" style={{ gap: '8px', justifyContent: 'flex-start', marginBottom: '0.85rem' }}>
                <ShieldAlert size={20} color="var(--accent-indigo)" />
                <h4>Community Guidelines</h4>
              </div>
              <ul style={{ paddingLeft: '1.25rem', fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.7' }}>
                <li>Keep questions relevant to campus life and academics.</li>
                <li>Be respectful and constructive when answering peers.</li>
                <li>Mark questions as resolved once answered.</li>
              </ul>
            </div>
          </div>

        </div>

        {/* Ask Question Modal */}
        <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Ask Campus Community">
          <form onSubmit={handleSubmit}>
            <label className="muted" style={{ fontSize: '0.8rem', marginBottom: '4px', display: 'block' }}>
              Question Title
            </label>
            <input
              name="title"
              placeholder="e.g. When is the deadline for submitting the CS lab assignment?"
              value={form.title}
              onChange={handleChange}
              required
            />

            <label className="muted" style={{ fontSize: '0.8rem', marginBottom: '4px', display: 'block' }}>
              Details & Context
            </label>
            <textarea
              name="description"
              placeholder="Provide background context so peers can assist you effectively..."
              rows={4}
              value={form.description}
              onChange={handleChange}
              required
            />

            <label className="muted" style={{ fontSize: '0.8rem', marginBottom: '4px', display: 'block' }}>
              Category Tag
            </label>
            <select name="tag" value={form.tag} onChange={handleChange}>
              <option value="general">General</option>
              <option value="academics">Academics</option>
              <option value="hostel">Hostel</option>
              <option value="labs">Labs</option>
            </select>

            {error && <div className="error">{error}</div>}

            <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '0.5rem' }}>
              Post Question to Community
            </button>
          </form>
        </Modal>
      </main>
    </div>
  );
}