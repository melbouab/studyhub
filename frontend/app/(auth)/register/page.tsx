'use client';

import { useState, useEffect } from 'react';
import { useRouter }           from 'next/navigation';
import { useAuth }             from '@/context/AuthContext';
import Link                    from 'next/link';
import '@/styles/auth.css';

// ── Constants for dropdown options ──────────────────────────────────────────
const MAJOR_OPTIONS = [
  'Computer Science',
  'Mathematics',
  'Physics',
  'Chemistry',
  'Biology',
  'History',
  'Literature',
  'Economics',
  'Engineering',
  'Medicine',
  'Law',
  'Other',
];

const SEMESTER_OPTIONS = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8'];

export default function RegisterPage() {
  const router = useRouter();
  const { register, isAuthenticated, isLoading } = useAuth();

  // Required fields
  const [firstName,  setFirstName]  = useState('');
  const [lastName,   setLastName]   = useState('');
  const [username,   setUsername]   = useState('');
  const [email,      setEmail]      = useState('');
  const [password,   setPassword]   = useState('');
  const [confirm,    setConfirm]    = useState('');

  // Optional fields
  const [major,     setMajor]     = useState('');
  const [semester,  setSemester]  = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');

  // State
  const [error,      setError]      = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Redirect if already authenticated
  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace('/');
    }
  }, [isLoading, isAuthenticated, router]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Client-side validation
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      await register({
        username,
        email,
        password,
        firstName,
        lastName,
        major:     major     || undefined,
        semester:  semester  || undefined,
        avatarUrl: avatarUrl || undefined,
      });
      router.push('/');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('400') || msg.includes('409')) {
        setError('Username or email is already taken. Please choose another.');
      } else if (msg.includes('500')) {
        setError('Server error — please try again in a moment.');
      } else {
        setError('Registration failed. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="auth-page">
        <div className="auth-orb" />
        <div className="auth-card auth-card--wide" style={{ textAlign: 'center', color: 'rgba(255,255,255,0.5)' }}>
          Checking session…
        </div>
      </div>
    );
  }

  const canSubmit =
    !submitting &&
    firstName.trim() &&
    lastName.trim() &&
    username.trim() &&
    email.trim() &&
    password.trim() &&
    confirm.trim();

  return (
    <div className="auth-page">
      <div className="auth-orb" />

      <div className="auth-card auth-card--wide">
        {/* Brand */}
        <div className="auth-brand">
          <span className="auth-brand__icon">📚</span>
          <h1 className="auth-brand__title">Create an account</h1>
          <p className="auth-brand__subtitle">Join the StudyHub community</p>
        </div>

        {/* Error banner */}
        {error && (
          <div className="auth-error" role="alert" style={{ marginBottom: '0.25rem' }}>
            <span className="auth-error__icon">⚠️</span>
            {error}
          </div>
        )}

        <form onSubmit={handleRegister} className="auth-form" noValidate>
          {/* ── Required section ────────────────────────────────────────── */}

          {/* Name row */}
          <div className="auth-row">
            <input
              id="register-firstname"
              className="auth-input"
              type="text"
              placeholder="First name *"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              autoComplete="given-name"
              required
              disabled={submitting}
            />
            <input
              id="register-lastname"
              className="auth-input"
              type="text"
              placeholder="Last name *"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              autoComplete="family-name"
              required
              disabled={submitting}
            />
          </div>

          {/* Username */}
          <input
            id="register-username"
            className="auth-input"
            type="text"
            placeholder="Username *"
            value={username}
            onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/\s/g, ''))}
            autoComplete="username"
            required
            disabled={submitting}
          />

          {/* Email */}
          <input
            id="register-email"
            className="auth-input"
            type="email"
            placeholder="Email address *"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
            disabled={submitting}
          />

          {/* Passwords */}
          <input
            id="register-password"
            className="auth-input"
            type="password"
            placeholder="Password (min. 6 characters) *"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            required
            disabled={submitting}
          />
          <input
            id="register-confirm"
            className={`auth-input${confirm && confirm !== password ? ' auth-input--error' : ''}`}
            type="password"
            placeholder="Confirm password *"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            autoComplete="new-password"
            required
            disabled={submitting}
          />
          {confirm && confirm !== password && (
            <p className="auth-match-error">Passwords do not match</p>
          )}

          {/* ── Optional section ───────────────────────────────────────── */}
          <div className="auth-divider">
            <span className="auth-divider__line" />
            <span className="auth-divider__text">Optional — complete later in Settings</span>
            <span className="auth-divider__line" />
          </div>

          <div className="auth-row">
            <div>
              <label htmlFor="register-major" className="auth-label">Major</label>
              <select
                id="register-major"
                className="auth-select"
                value={major}
                onChange={(e) => setMajor(e.target.value)}
                disabled={submitting}
              >
                <option value="">Select major</option>
                {MAJOR_OPTIONS.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="register-semester" className="auth-label">Semester</label>
              <select
                id="register-semester"
                className="auth-select"
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                disabled={submitting}
              >
                <option value="">Select semester</option>
                {SEMESTER_OPTIONS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="register-avatar" className="auth-label">Avatar URL</label>
            <input
              id="register-avatar"
              className="auth-input"
              type="url"
              placeholder="https://example.com/avatar.jpg"
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              disabled={submitting}
            />
          </div>

          {/* Submit */}
          <button
            id="register-submit"
            type="submit"
            className="auth-button"
            disabled={!canSubmit}
          >
            {submitting ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account?{' '}
          <Link href="/login">Log in</Link>
        </p>
      </div>
    </div>
  );
}
