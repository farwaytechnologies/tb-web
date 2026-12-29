import { request } from '../request';
import useLoginReadiness from '../Components/useLoginReadiness';
import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import SEO from '../Components/SEO';
import '../Styles/PagesStyle/Login.css';

const API = import.meta.env.VITE_API_URL;

export default function Login({ role = 'student' }) {
  const [isSignup, setIsSignup] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotStatus, setForgotStatus] = useState(''); // 'success' | 'error' | ''
  const [forgotMsg, setForgotMsg] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', referralCode: '' });
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const { notice, begin, finish, loading, disabled } = useLoginReadiness();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    if (token && user) {
      if (user.role === 'tutor') navigate('/tutor/dashboard');
      else if (user.role === 'student') navigate('/user/dashboard');
      else if (user.role === 'admin') navigate('/admin/dashboard');
      else if (user.role === 'sales_executive') navigate('/sales-executive/dashboard');
    }
    // Pre-fill referral code from ?ref= query param
    const params = new URLSearchParams(location.search);
    const ref = params.get('ref');
    if (ref) {
      setForm(prev => ({ ...prev, referralCode: ref.toUpperCase() }));
      setIsSignup(true);
    }
  }, [navigate, location.search]);

  const handleChange = e => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleForgot = async e => {
    e.preventDefault();
    setForgotLoading(true);
    setForgotStatus('');
    try {
      const res = await request(`${API}/api/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: forgotEmail }),
      });
      const data = await res.json();
      setForgotStatus(res.ok ? 'success' : 'error');
      setForgotMsg(data.message);
    } catch {
      setForgotStatus('error');
      setForgotMsg('Failed to send reset email. Try again.');
    } finally {
      setForgotLoading(false);
    }
  };

  const handleSubmit = async e => {
    e.preventDefault();
    if (!begin()) return;
    setError('');

    const url = isSignup ? `${API}/api/auth/register` : `${API}/api/auth/login`;
    const payload = isSignup
      ? { ...form, role }
      : { email: form.email, password: form.password };

    try {
      const res = await request(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.banned) throw new Error(`🚫 Account banned: ${data.banReason}`);
        throw new Error(data.message || 'Something went wrong');
      }
      if (!isSignup) {
        if (data.user.role !== role) throw new Error(`Access denied. This account is not a ${role}.`);
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        window.dispatchEvent(new Event('userLoggedIn'));
        if (role === 'tutor') navigate('/tutor/dashboard');
        else navigate('/user/dashboard');
      } else {
        setError('');
        setIsSignup(false);
        setForm({ name: '', email: '', password: '', referralCode: '' });
        // show success inline
        setError('__success__Account created! You can now log in.');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      finish();
    }
  };

  const isSuccess = error.startsWith('__success__');
  const errorMsg  = isSuccess ? error.replace('__success__', '') : error;

  // ── Login / Signup form ───────────────────────────────────────────────────
  const isStudent = role === 'student';
  const accent    = isStudent ? '#6366f1' : '#8b5cf6';
  const accentRgb = isStudent ? '99,102,241' : '139,92,246';
  const roleLabel = isStudent ? '🎓 Student' : '📚 Tutor';
  const roleDesc  = role;
  const gradient = `linear-gradient(135deg, ${accent}, ${isStudent ? '#8b5cf6' : '#6366f1'})`;

  return (
    <div className="lp-page">
      <SEO
        title={isSignup ? `Sign Up as ${roleLabel}` : `Sign In as ${roleLabel}`}
        description={`${isSignup ? 'Create your TechBorg account' : 'Sign in to TechBorg'} as a ${roleDesc}. Access courses, exams, certificates and more.`}
        url={location.pathname}
        noindex={true}
      />
      <div className="lp-glow lp-glow--top" style={{ '--accent': accent }} />
      <div className="lp-glow lp-glow--bottom" />

      <div className="lp-form-card">
        {/* Header */}
        <div className="lp-form-header">
          <div className="lp-role-pill" style={{ background: `rgba(${accentRgb},0.12)`, border: `1px solid rgba(${accentRgb},0.3)`, color: accent }}>
            {roleLabel}
          </div>
          <h2 className="lp-form-title">{isSignup ? 'Create account' : 'Sign in'}</h2>
          <p className="lp-form-sub">{isSignup ? `Join as a ${roleDesc}` : `Welcome back, ${roleDesc}`}</p>
        </div>

        {/* Alert */}
        {error && (
          <div className={`lp-alert ${isSuccess ? 'lp-alert--success' : 'lp-alert--error'}`}>
            {isSuccess ? '✓' : '⚠'} {errorMsg}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="lp-form">
          {isSignup && (
            <div className="lp-field">
              <label>Full Name</label>
              <input
                type="text"
                name="name"
                placeholder="Your full name"
                value={form.name}
                onChange={handleChange}
                required
                style={{ '--focus-color': accent }}
              />
            </div>
          )}

          {isSignup && (
            <div className="lp-field">
              <label>Referral Code <span style={{ opacity: 0.5, fontSize: '0.8em' }}>(optional)</span></label>
              <input
                type="text"
                name="referralCode"
                placeholder="TB-XXXXXXXX"
                value={form.referralCode}
                onChange={e => setForm(prev => ({ ...prev, referralCode: e.target.value.toUpperCase() }))}
                style={{ '--focus-color': accent }}
              />
            </div>
          )}

          <div className="lp-field">
            <label>Email</label>
            <input
              type="email"
              name="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange}
              required
              style={{ '--focus-color': accent }}
            />
          </div>

          <div className="lp-field">
            <label>Password</label>
            <div className="lp-pass-wrap">
              <input
                type={showPass ? 'text' : 'password'}
                name="password"
                placeholder="••••••••"
                value={form.password}
                onChange={handleChange}
                required
                style={{ '--focus-color': accent }}
              />
              <button type="button" className="lp-pass-toggle" onClick={() => setShowPass(p => !p)}>
                {showPass ? '🙈' : '👁'}
              </button>
            </div>
            {!isSignup && (
              <button
                type="button"
                className="lp-toggle-btn"
                style={{ color: accent, fontSize: '12px', marginTop: '6px', display: 'block', textAlign: 'right', width: '100%' }}
                onClick={() => { setShowForgot(true); setError(''); setForgotStatus(''); setForgotMsg(''); setForgotEmail(''); }}
              >
                Forgot password?
              </button>
            )}
          </div>

          {notice}
          <button
            type="submit"
            className="lp-submit-btn"
            disabled={disabled}
            style={{ background: gradient }}
          >
            {loading ? <span className="lp-btn-spinner" /> : (isSignup ? 'Create Account' : 'Sign In')}
          </button>
        </form>

        <p className="lp-toggle">
          {isSignup ? 'Already have an account?' : "Don't have an account?"}
          <button className="lp-toggle-btn" style={{ color: accent }} onClick={() => { setIsSignup(p => !p); setError(''); }}>
            {isSignup ? 'Sign In' : 'Sign Up'}
          </button>
        </p>
      </div>

      {/* Forgot Password Overlay */}
      {showForgot && (
        <div className="lp-forgot-overlay" onClick={() => setShowForgot(false)}>
          <div className="lp-forgot-modal" onClick={e => e.stopPropagation()}>
            <button className="lp-back-btn" onClick={() => setShowForgot(false)}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M15 18l-6-6 6-6" />
              </svg>
              Back
            </button>
            <div className="lp-form-header">
              <h2 className="lp-form-title">Forgot password?</h2>
              <p className="lp-form-sub">Enter your email and we'll send a reset link</p>
            </div>
            {forgotMsg && (
              <div className={`lp-alert ${forgotStatus === 'success' ? 'lp-alert--success' : 'lp-alert--error'}`}>
                {forgotStatus === 'success' ? '✓' : '⚠'} {forgotMsg}
              </div>
            )}
            {forgotStatus !== 'success' && (
              <form onSubmit={handleForgot} className="lp-form">
                <div className="lp-field">
                  <label>Email</label>
                  <input
                    type="email"
                    placeholder="you@example.com"
                    value={forgotEmail}
                    onChange={e => setForgotEmail(e.target.value)}
                    required
                    style={{ '--focus-color': accent }}
                  />
                </div>
                <button type="submit" className="lp-submit-btn" disabled={forgotLoading}
                  style={{ background: gradient }}>
                  {forgotLoading ? <span className="lp-btn-spinner" /> : 'Send Reset Link'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
