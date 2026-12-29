import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { KeyRound, ArrowLeft, CheckCircle2, Copy, Compass } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function VerifyOtp() {
  const { state } = useLocation();
  const email = state?.email;
  const devOtp = state?.devOtp;
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  if (!email) {
    navigate('/login');
    return null;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/verify-otp', { email, otp });
      login(res.data.token, res.data.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickFill = () => {
    if (devOtp) {
      setOtp(devOtp);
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
            Security Verification
          </h1>
          <p className="muted" style={{ fontSize: '1.05rem', maxWidth: '440px', margin: '0 auto' }}>
            Enter the 6-digit access code sent to <strong style={{ color: 'var(--text-main)' }}>{email}</strong>
          </p>
        </div>

        {/* Verification Card */}
        <div className="card card-glass" style={{ padding: '2.5rem 2rem', borderRadius: 'var(--radius-lg)' }}>
          <div className="flex-center" style={{ flexDirection: 'column', textAlign: 'center', marginBottom: '1.5rem' }}>
            <div
              className="flex-center"
              style={{
                width: 56,
                height: 56,
                borderRadius: '50%',
                background: 'rgba(99, 102, 241, 0.1)',
                color: 'var(--accent-indigo)',
                marginBottom: '0.75rem',
              }}
            >
              <KeyRound size={28} />
            </div>
            <h2 style={{ fontSize: '1.4rem' }}>Enter Security Code</h2>
          </div>

          {devOtp && (
            <div
              style={{
                background: 'rgba(16, 185, 129, 0.08)',
                border: '1px solid rgba(16, 185, 129, 0.2)',
                borderRadius: 'var(--radius-sm)',
                padding: '0.85rem',
                marginBottom: '1.5rem',
              }}
            >
              <div className="flex-between">
                <div>
                  <span className="tag tag-emerald">Dev Mode</span>
                  <p style={{ fontSize: '0.85rem', marginTop: '4px', color: 'var(--text-main)' }}>
                    Code: <strong style={{ letterSpacing: '2px', fontSize: '1.1rem' }}>{devOtp}</strong>
                  </p>
                </div>
                <button
                  type="button"
                  className="btn-secondary btn-small"
                  onClick={handleQuickFill}
                  style={{ gap: '4px' }}
                >
                  <Copy size={14} /> Auto-fill Code
                </button>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="6-digit code"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              maxLength={6}
              style={{
                textAlign: 'center',
                letterSpacing: '10px',
                fontSize: '1.5rem',
                fontWeight: '700',
                padding: '0.9rem',
                marginBottom: '1.25rem',
              }}
              required
            />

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
              }}
            >
              {loading ? (
                'Verifying Code...'
              ) : (
                <>
                  <CheckCircle2 size={20} /> Verify & Access Campus
                </>
              )}
            </button>
          </form>

          <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
            <button
              className="btn-secondary btn-small"
              onClick={() => navigate('/login')}
              style={{ gap: '6px' }}
            >
              <ArrowLeft size={14} /> Back to Sign In
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}