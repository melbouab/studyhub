'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams }    from 'next/navigation';
import { useAuth }                       from '@/context/AuthContext';
import Link                              from 'next/link';
import '@/styles/auth.css';

function LoginForm() {
  const router       = useRouter();
  const searchParams = useSearchParams();
  const { login, isAuthenticated, isLoading } = useAuth();

  const [username,   setUsername]   = useState('');
  const [password,   setPassword]  = useState('');
  const [error,      setError]     = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Already logged in → skip this page
  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace('/');
    }
  }, [isLoading, isAuthenticated, router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await login({ username, password });
      const next = searchParams.get('next');
      router.push(next && next.startsWith('/') ? next : '/');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('401') || msg.includes('403')) {
        setError('Incorrect username or password. Please try again.');
      } else if (msg.includes('500')) {
        setError('Server error — please try again in a moment.');
      } else {
        setError('Login failed. Check your credentials and try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="auth-page">
        <div className="auth-orb" />
        <div className="auth-card" style={{ textAlign: 'center', color: 'rgba(255,255,255,0.5)' }}>
          Checking session…
        </div>
      </div>
    );
  }

  const canSubmit = !submitting && username.trim() && password.trim();

  return (
    <div className="auth-page">
      <div className="auth-orb" />

      <div className="auth-card">
        {/* Brand */}
        <div className="auth-brand">
          <span className="auth-brand__icon">📚</span>
          <h1 className="auth-brand__title">Welcome back</h1>
          <p className="auth-brand__subtitle">Log in to StudyHub</p>
        </div>

        {/* Error banner */}
        {error && (
          <div className="auth-error" role="alert">
            <span className="auth-error__icon">⚠️</span>
            {error}
          </div>
        )}

        {/* Demo hint */}
        <div className="auth-hint">
          <span>💡</span>
          <span>
            <strong>Demo:</strong> alice / bob / carol / dan / eva — password: <code>password123</code>
          </span>
        </div>

        <form onSubmit={handleLogin} className="auth-form" noValidate>
          <input
            id="login-username"
            className="auth-input"
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            required
            disabled={submitting}
          />
          <input
            id="login-password"
            className="auth-input"
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
            disabled={submitting}
          />

          <button
            id="login-submit"
            type="submit"
            className="auth-button"
            disabled={!canSubmit}
          >
            {submitting ? 'Logging in…' : 'Log in'}
          </button>
        </form>

        <p className="auth-footer">
          Don&apos;t have an account?{' '}
          <Link href="/register">Register</Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="auth-page">
          <div className="auth-orb" />
          <div className="auth-card" style={{ textAlign: 'center', color: 'rgba(255,255,255,0.5)' }}>
            Loading…
          </div>
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
