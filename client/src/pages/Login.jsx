import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Compass, User, Mail, ArrowRight, ShieldCheck } from 'lucide-react';
import api from '../api/axios';

export default function Login() {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const cleanEmail = email.trim().toLowerCase();
    const isVitEmail = cleanEmail.endsWith('@vitstudent.ac.in') || cleanEmail.endsWith('@vitsudent.ac.in');

    if (!isVitEmail) {
      setError('Please use your official university email address ending with @vitstudent.ac.in');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/auth/request-otp', { email: cleanEmail, name });
      navigate('/verify-otp', { state: { email: cleanEmail, devOtp: res.data.devOtp } });
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-viewport" style={{ justifyContent: 'center', minHeight: '100vh', padding: '2rem 1rem' }}>
      <div className="container" style={{ maxWidth: '540px', margin: '0 auto' }}>
        
        {/* Top Centered Brand Showcase */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div
            className="flex-center"
            style={{
              width: 72,
              height: 72,
              borderRadius: '20px',
              background: 'var(--accent-indigo-gradient)',
              color: '#ffffff',
              margin: '0 auto 1.25rem',
              boxShadow: 'var(--glow-indigo)',
            }}
          >
            <Compass size={40} />
          </div>

          <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '0.5rem', letterSpacing: '-0.02em' }}>
            OrientU — Fresher Orientation Portal
          </h1>
          <p className="muted" style={{ fontSize: '1.05rem', maxWidth: '460px', margin: '0 auto' }}>
            Simplifying campus onboarding for fresher students.
          </p>
        </div>

        {/* Expanded Student Sign In Card */}
        <div className="card card-glass" style={{ padding: '2.5rem 2rem', borderRadius: 'var(--radius-lg)' }}>
          <div className="flex-between" style={{ marginBottom: '1.75rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
            <div>
              <h2 style={{ fontSize: '1.4rem' }}>Student Sign In</h2>
              <p className="muted" style={{ fontSize: '0.875rem', marginTop: '2px' }}>Enter your name & @vitstudent.ac.in email</p>
            </div>
            <span className="tag tag-emerald" style={{ padding: '0.3rem 0.8rem', fontSize: '0.8rem' }}>
              <ShieldCheck size={14} /> Instant OTP
            </span>
          </div>

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '1.25rem' }}>
              <label className="muted" style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px', display: 'block', color: 'var(--text-main)' }}>
                Full Name
              </label>
              <div style={{ position: 'relative' }}>
                <User
                  size={20}
                  color="var(--text-muted)"
                  style={{ position: 'absolute', left: 16, top: 14 }}
                />
                <input
                  type="text"
                  placeholder="e.g. Alex Johnson"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  style={{ paddingLeft: '48px', padding: '0.85rem 1rem 0.85rem 48px', fontSize: '0.95rem' }}
                />
              </div>
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label className="muted" style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px', display: 'block', color: 'var(--text-main)' }}>
                University Email Address
              </label>
              <div style={{ position: 'relative' }}>
                <Mail
                  size={20}
                  color="var(--text-muted)"
                  style={{ position: 'absolute', left: 16, top: 14 }}
                />
                <input
                  type="email"
                  placeholder="name@vitstudent.ac.in"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{ paddingLeft: '48px', padding: '0.85rem 1rem 0.85rem 48px', fontSize: '0.95rem' }}
                  required
                />
              </div>
            </div>

            {error && <div className="error">{error}</div>}

            <button
              type="submit"
              className="btn-primary"
              disabled={loading}
              style={{
                width: '100%',
                padding: '0.9rem 1.5rem',
                fontSize: '1rem',
                borderRadius: 'var(--radius-md)',
                marginTop: '0.5rem',
              }}
            >
              {loading ? (
                'Sending Access Code...'
              ) : (
                <>
                  Continue to Verification <ArrowRight size={20} />
                </>
              )}
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}