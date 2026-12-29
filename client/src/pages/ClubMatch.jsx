import { useState, useEffect } from 'react';
import Header from '../components/Header';
import Modal from '../components/Modal';
import api from '../api/axios';
import {
  Users,
  Compass,
  Sparkles,
  ChevronRight,
  RotateCcw,
  Search,
  CheckCircle2,
  Mail,
  Phone,
  MapPin,
  Clock,
  Award,
  Zap,
  ArrowRight,
  ExternalLink,
  HelpCircle
} from 'lucide-react';

export default function ClubMatch() {
  const [viewMode, setViewMode] = useState('quiz'); // 'quiz' | 'results' | 'directory'
  const [allClubs, setAllClubs] = useState([]);
  const [rankedMatches, setRankedMatches] = useState([]);
  const [selectedClub, setSelectedClub] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Category & search for directory
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Quiz state
  const [quizStep, setQuizStep] = useState(0);
  const [answers, setAnswers] = useState({
    interest: 'coding',
    commitment: 'Moderate',
    rolePreference: 'Developer',
    primaryGoal: 'Hackathons'
  });

  const quizQuestions = [
    {
      id: 'interest',
      title: 'What area excites you most for extracurricular campus life?',
      subtitle: 'Pick the domain you want to invest your after-class hours in.',
      options: [
        { label: '💻 Coding, Web, AI & Hackathons', value: 'coding', desc: 'Software engineering, machine learning, and app development.' },
        { label: '🏎️ Motorsports, Hardware & Robotics', value: 'motorsports', desc: 'CAD design, building physical racecars, combat robots, and IoT circuits.' },
        { label: '🎭 Theater, Dance, Music & Stage', value: 'cultural', desc: 'Stage productions, street plays, choreography, and band music.' },
        { label: '🎙️ Debating, MUN & Public Speaking', value: 'public-speaking', desc: 'Parliamentary debate, geopolitics, analytical speech, and persuasion.' },
        { label: '🤝 Event Management & Social Drives', value: 'social', desc: 'Mega fest planning, sponsorship, volunteer campaigns, and leadership.' }
      ]
    },
    {
      id: 'commitment',
      title: 'How much time can you comfortably dedicate each week?',
      subtitle: 'Balance your academics and club workshops without burning out.',
      options: [
        { label: '🌿 Casual (2-3 hrs/week)', value: 'Casual', desc: 'Light weekend workshops, community discussions, and flexible participation.' },
        { label: '⚡ Moderate (4-6 hrs/week)', value: 'Moderate', desc: 'Bi-weekly team syncs, skill sessions, and mid-tier hackathon projects.' },
        { label: '🔥 Intense (8+ hrs/week)', value: 'Intense', desc: 'Late night garage sessions, national contests, and competitive teams.' }
      ]
    },
    {
      id: 'rolePreference',
      title: 'What role would you love to perform in a club team?',
      subtitle: 'Clubs recruit for specific specialized fresher teams.',
      options: [
        { label: 'Developer / Technical Builder', value: 'Developer', desc: 'Building systems, testing algorithms, and writing code.' },
        { label: 'Creative Artist / Performer', value: 'Performer', desc: 'Acting, dancing, singing, writing scripts, or visual design.' },
        { label: 'Hardware Fabricator / Mechanist', value: 'Hardware', desc: 'Hands-on wiring, component testing, CAD drafting, and soldering.' },
        { label: 'Organizer, PR & Sponsorship Lead', value: 'Manager', desc: 'Connecting with corporate sponsors, anchoring, and running festival logistics.' }
      ]
    },
    {
      id: 'primaryGoal',
      title: 'What is your #1 dream milestone for Year 1?',
      subtitle: 'Orient your fresher journey toward what matters most to you.',
      options: [
        { label: '🏆 Win college hackathons & code challenges', value: 'Hackathons', desc: 'Build an impressive portfolio of software wins.' },
        { label: '🏎️ Fabricate a working vehicle or combat robot', value: 'Racecar', desc: 'Compete in national circuits and inter-college expos.' },
        { label: '🌟 Overcome stage fright & speak with confidence', value: 'Confidence', desc: 'Master public communication and creative expression.' },
        { label: '🌐 Build a wide network of senior mentors & friends', value: 'Network', desc: 'Connect across branches and gain guidance for placements.' }
      ]
    }
  ];

  useEffect(() => {
    fetchClubs();
  }, []);

  const fetchClubs = async () => {
    try {
      const res = await api.get('/clubs');
      setAllClubs(res.data);
    } catch (err) {
      console.error('Error fetching clubs', err);
    }
  };

  const handleSelectOption = (field, value) => {
    setAnswers((prev) => ({ ...prev, [field]: value }));
  };

  const handleNextQuestion = () => {
    if (quizStep < quizQuestions.length - 1) {
      setQuizStep((prev) => prev + 1);
    } else {
      submitQuiz();
    }
  };

  const submitQuiz = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.post('/clubs/match', answers);
      setRankedMatches(res.data.matches);
      setViewMode('results');
    } catch (err) {
      setError('Could not calculate club matches. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const filteredDirectoryClubs = allClubs.filter((c) => {
    const matchesCategory = selectedCategory === 'All' || c.category === selectedCategory;
    const matchesSearch =
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.shortName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.tags?.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="app-viewport">
      <Header />
      <div className="container">

        {/* Hero Section */}
        <div className="card card-hero" style={{ marginBottom: '1.75rem' }}>
          <div className="flex-between" style={{ flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <div style={{ display: 'flex', gap: '6px', marginBottom: '8px' }}>
                <span className="tag tag-indigo">
                  <Users size={13} /> Club Match Finder
                </span>
                <span className="tag tag-purple">Smart Compatibility Match</span>
              </div>
              <h1 style={{ fontSize: '2rem', marginTop: '4px' }}>
                Find Your Perfect Campus Community 🤝
              </h1>
              <p className="muted" style={{ fontSize: '1rem', marginTop: '4px', maxWidth: '680px' }}>
                College life is defined by the clubs you join. Take our 60-second interest quiz to get matched with student chapters, or browse senior coordinators directly.
              </p>
            </div>

            {/* View Mode Toggle Switch */}
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={() => setViewMode(rankedMatches.length > 0 ? 'results' : 'quiz')}
                className={`btn-small ${viewMode === 'quiz' || viewMode === 'results' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ gap: '6px' }}
              >
                <Sparkles size={14} /> Match Quiz
              </button>
              <button
                onClick={() => setViewMode('directory')}
                className={`btn-small ${viewMode === 'directory' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ gap: '6px' }}
              >
                <Compass size={14} /> Browse All Clubs ({allClubs.length})
              </button>
            </div>
          </div>
        </div>

        {error && <div className="error">{error}</div>}

        {/* -------------------- MODE 1: QUIZ -------------------- */}
        {viewMode === 'quiz' && (
          <div style={{ maxWidth: '680px', margin: '0 auto' }}>
            {/* Quiz Progress Bar */}
            <div style={{ marginBottom: '1.5rem' }}>
              <div className="flex-between" style={{ marginBottom: '6px', fontSize: '0.85rem' }}>
                <span className="muted">QUESTION {quizStep + 1} OF {quizQuestions.length}</span>
                <span style={{ color: 'var(--accent-indigo)', fontWeight: 700 }}>
                  {Math.round(((quizStep + 1) / quizQuestions.length) * 100)}% Complete
                </span>
              </div>
              <div style={{ height: 6, background: 'var(--border-color)', borderRadius: 99, overflow: 'hidden' }}>
                <div
                  style={{
                    height: '100%',
                    width: `${((quizStep + 1) / quizQuestions.length) * 100}%`,
                    background: 'var(--accent-indigo)',
                    transition: 'width 0.3s ease'
                  }}
                />
              </div>
            </div>

            {/* Quiz Question Card */}
            <div className="card card-glass" style={{ padding: '2rem', borderRadius: 'var(--radius-lg)' }}>
              <h2 style={{ fontSize: '1.4rem', marginBottom: '4px' }}>
                {quizQuestions[quizStep].title}
              </h2>
              <p className="muted" style={{ fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                {quizQuestions[quizStep].subtitle}
              </p>

              {/* Options List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.75rem' }}>
                {quizQuestions[quizStep].options.map((opt) => {
                  const currentField = quizQuestions[quizStep].id;
                  const isSelected = answers[currentField] === opt.value;

                  return (
                    <div
                      key={opt.value}
                      onClick={() => handleSelectOption(currentField, opt.value)}
                      style={{
                        padding: '1rem 1.25rem',
                        borderRadius: 'var(--radius-md)',
                        border: '1.5px solid',
                        borderColor: isSelected ? 'var(--accent-indigo)' : 'var(--border-color)',
                        background: isSelected ? 'rgba(99, 102, 241, 0.08)' : 'var(--bg-card)',
                        cursor: 'pointer',
                        transition: 'var(--transition-fast)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between'
                      }}
                    >
                      <div>
                        <strong style={{ fontSize: '0.95rem', color: isSelected ? 'var(--accent-indigo)' : 'var(--text-main)' }}>
                          {opt.label}
                        </strong>
                        <p className="muted" style={{ fontSize: '0.8rem', marginTop: '2px' }}>
                          {opt.desc}
                        </p>
                      </div>
                      {isSelected ? (
                        <CheckCircle2 size={20} color="var(--accent-indigo)" />
                      ) : (
                        <div style={{ width: 18, height: 18, borderRadius: '50%', border: '2px solid var(--border-color)' }} />
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Navigation Buttons */}
              <div className="flex-between">
                <button
                  type="button"
                  className="btn-secondary"
                  disabled={quizStep === 0}
                  onClick={() => setQuizStep((prev) => prev - 1)}
                  style={{ opacity: quizStep === 0 ? 0.5 : 1 }}
                >
                  Previous
                </button>

                <button
                  type="button"
                  className="btn-primary"
                  onClick={handleNextQuestion}
                  disabled={loading}
                  style={{ gap: '6px' }}
                >
                  {loading
                    ? 'Matching Clubs...'
                    : quizStep === quizQuestions.length - 1
                    ? 'Reveal Matched Clubs 🎉'
                    : 'Next Question'}
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* -------------------- MODE 2: MATCH RESULTS -------------------- */}
        {viewMode === 'results' && (
          <div>
            <div className="flex-between" style={{ marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <h2>Your Top Recommended Student Chapters 🎯</h2>
                <p className="muted" style={{ fontSize: '0.9rem' }}>
                  Ranked by compatibility with your interest ({answers.interest}), commitment ({answers.commitment}), and role ({answers.rolePreference}).
                </p>
              </div>

              <button
                onClick={() => {
                  setQuizStep(0);
                  setViewMode('quiz');
                }}
                className="btn-secondary btn-small"
                style={{ gap: '6px' }}
              >
                <RotateCcw size={14} /> Retake Quiz
              </button>
            </div>

            {/* Results Grid */}
            <div className="grid-2col-equal" style={{ marginBottom: '2rem' }}>
              {rankedMatches.map((club, idx) => (
                <div
                  key={club._id}
                  className="card"
                  style={{
                    padding: '1.5rem',
                    borderLeft: idx === 0 ? '5px solid var(--accent-indigo)' : '1px solid var(--border-color)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between'
                  }}
                >
                  <div>
                    <div className="flex-between" style={{ marginBottom: '0.75rem' }}>
                      <span className="tag tag-indigo" style={{ fontWeight: 700 }}>
                        {club.category}
                      </span>
                      <span
                        className="tag"
                        style={{
                          background: club.matchPercentage >= 90 ? 'rgba(16, 185, 129, 0.15)' : 'rgba(99, 102, 241, 0.15)',
                          color: club.matchPercentage >= 90 ? 'var(--accent-emerald)' : 'var(--accent-indigo)',
                          fontWeight: 700,
                          fontSize: '0.85rem'
                        }}
                      >
                        ⚡ {club.matchPercentage}% Match
                      </span>
                    </div>

                    <h3 style={{ fontSize: '1.25rem', marginBottom: '4px' }}>{club.name}</h3>
                    <p style={{ fontSize: '0.85rem', color: 'var(--accent-indigo)', fontWeight: 600, marginBottom: '0.75rem' }}>
                      "{club.tagline || 'Student Driven Chapter'}"
                    </p>

                    <p className="muted" style={{ fontSize: '0.875rem', lineHeight: 1.5, marginBottom: '1rem' }}>
                      {club.description}
                    </p>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '1rem' }}>
                      {club.tags?.map((t) => (
                        <span key={t} className="tag" style={{ fontSize: '0.7rem' }}>
                          #{t}
                        </span>
                      ))}
                    </div>

                    <div style={{ fontSize: '0.825rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                        <Clock size={14} /> Time: <strong>{club.timeCommitment}</strong>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <MapPin size={14} /> Meets at: <strong>{club.meetingVenue}</strong>
                      </div>
                    </div>
                  </div>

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
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div className="avatar-mini" style={{ width: 30, height: 30, fontSize: '0.8rem' }}>
                        {club.seniorContact?.name?.charAt(0) || 'S'}
                      </div>
                      <div style={{ fontSize: '0.8rem' }}>
                        <strong>{club.seniorContact?.name}</strong>
                        <p className="muted" style={{ fontSize: '0.7rem' }}>{club.seniorContact?.role}</p>
                      </div>
                    </div>

                    <button
                      onClick={() => setSelectedClub(club)}
                      className="btn-primary btn-small"
                      style={{ gap: '6px' }}
                    >
                      View Profile & Contact <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* -------------------- MODE 3: DIRECTORY -------------------- */}
        {viewMode === 'directory' && (
          <div>
            {/* Filter & Search Bar */}
            <div className="flex-between" style={{ marginBottom: '1.25rem', flexWrap: 'wrap', gap: '1rem' }}>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {['All', 'Technical', 'Cultural', 'Motorsports', 'Literary & Debating', 'Social & Management'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`day-tab ${selectedCategory === cat ? 'active' : ''}`}
                    style={{
                      background: selectedCategory === cat ? 'var(--accent-indigo)' : 'var(--bg-card)',
                      color: selectedCategory === cat ? '#fff' : 'var(--text-main)',
                      borderColor: selectedCategory === cat ? 'var(--accent-indigo)' : 'var(--border-color)',
                      padding: '0.45rem 1rem',
                      fontSize: '0.8rem'
                    }}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div style={{ position: 'relative', width: 280 }}>
                <Search size={16} color="var(--text-muted)" style={{ position: 'absolute', left: 12, top: 12 }} />
                <input
                  type="text"
                  placeholder="Search clubs & tags..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{ paddingLeft: '38px', marginBottom: 0, fontSize: '0.85rem' }}
                />
              </div>
            </div>

            {/* Clubs Grid */}
            <div className="grid-2col-equal">
              {filteredDirectoryClubs.map((club) => (
                <div key={club._id} className="card" style={{ padding: '1.5rem' }}>
                  <div className="flex-between" style={{ marginBottom: '0.5rem' }}>
                    <span className="tag tag-indigo">{club.category}</span>
                    <span className="muted" style={{ fontSize: '0.75rem' }}>{club.timeCommitment}</span>
                  </div>

                  <h3 style={{ fontSize: '1.2rem', marginBottom: '4px' }}>{club.name}</h3>
                  <p className="muted" style={{ fontSize: '0.85rem', lineHeight: 1.5, marginBottom: '1rem' }}>
                    {club.description}
                  </p>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '1rem' }}>
                    {club.tags?.map((t) => (
                      <span key={t} className="tag" style={{ fontSize: '0.7rem' }}>
                        #{t}
                      </span>
                    ))}
                  </div>

                  <div className="flex-between" style={{ borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem' }}>
                    <div style={{ fontSize: '0.8rem' }}>
                      <span className="muted">Lead:</span> <strong>{club.seniorContact?.name}</strong>
                    </div>

                    <button
                      onClick={() => setSelectedClub(club)}
                      className="btn-secondary btn-small"
                      style={{ gap: '4px' }}
                    >
                      Club Details <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

      {/* Modal: Full Club Profile & Senior Contact */}
      {selectedClub && (
        <Modal
          isOpen={!!selectedClub}
          onClose={() => setSelectedClub(null)}
          title={selectedClub.name}
        >
          <div>
            <div style={{ display: 'flex', gap: '6px', marginBottom: '0.75rem' }}>
              <span className="tag tag-indigo">{selectedClub.category}</span>
              <span className="tag tag-purple">{selectedClub.timeCommitment}</span>
            </div>

            <p style={{ fontSize: '0.95rem', color: 'var(--text-main)', marginBottom: '1rem', lineHeight: 1.5 }}>
              {selectedClub.description}
            </p>

            {/* Recruiting Roles */}
            {selectedClub.recruitingRoles?.length > 0 && (
              <div style={{ marginBottom: '1rem' }}>
                <strong style={{ fontSize: '0.85rem', display: 'block', marginBottom: '6px' }}>
                  Open Fresher Recruitment Roles:
                </strong>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {selectedClub.recruitingRoles.map((role) => (
                    <span key={role} className="tag tag-emerald" style={{ fontSize: '0.75rem' }}>
                      ✓ {role}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Benefits */}
            {selectedClub.benefits?.length > 0 && (
              <div style={{ marginBottom: '1.25rem' }}>
                <strong style={{ fontSize: '0.85rem', display: 'block', marginBottom: '6px' }}>
                  What You'll Gain:
                </strong>
                <ul style={{ paddingLeft: '1.25rem', fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                  {selectedClub.benefits.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Senior POC Contact Card */}
            <div
              style={{
                background: 'var(--bg-main)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-md)',
                padding: '1rem',
                marginBottom: '1.25rem'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '0.75rem' }}>
                <div className="avatar-mini" style={{ width: 36, height: 36 }}>
                  {selectedClub.seniorContact?.name?.charAt(0) || 'S'}
                </div>
                <div>
                  <h4 style={{ fontSize: '0.95rem' }}>{selectedClub.seniorContact?.name}</h4>
                  <p className="muted" style={{ fontSize: '0.75rem' }}>
                    {selectedClub.seniorContact?.role} ({selectedClub.seniorContact?.year})
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.85rem' }}>
                <a
                  href={`mailto:${selectedClub.seniorContact?.email}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    color: 'var(--accent-indigo)',
                    textDecoration: 'none'
                  }}
                >
                  <Mail size={15} /> {selectedClub.seniorContact?.email}
                </a>

                {selectedClub.seniorContact?.whatsapp && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)' }}>
                    <Phone size={15} /> WhatsApp: {selectedClub.seniorContact?.whatsapp}
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: '10px' }}>
              <a
                href={`mailto:${selectedClub.seniorContact?.email}?subject=Interested in joining ${selectedClub.shortName} as Fresher`}
                style={{ flex: 1, textDecoration: 'none' }}
              >
                <button className="btn-primary" style={{ width: '100%', gap: '6px' }}>
                  <Mail size={16} /> Email Senior Lead
                </button>
              </a>

              {selectedClub.joinUrl && selectedClub.joinUrl !== '#' && (
                <a
                  href={selectedClub.joinUrl}
                  target="_blank"
                  rel="noreferrer"
                  style={{ flex: 1, textDecoration: 'none' }}
                >
                  <button className="btn-secondary" style={{ width: '100%', gap: '6px' }}>
                    Official Portal <ExternalLink size={15} />
                  </button>
                </a>
              )}
            </div>
          </div>
        </Modal>
      )}

    </div>
  );
}
