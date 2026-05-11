'use client';

// ─────────────────────────────────────────────────────────────────────────────
// Main Layout — app/(main)/layout.tsx
//
// Covers: /  /profile/[id]  /settings  /messages  /create  /admin/**
//
// Responsibilities:
//   1. Auth guard  — if not logged in, push to /login
//   2. Full app shell  — Sidebar + top Navbar + main content area
//
// Must be a Client Component because:
//   • useAuth()      needs React context  (client-side)
//   • usePathname()  needs the router API (client-side)
//   • useRouter()    for the auth redirect
//
// URL transparency: the (main) group prefix is invisible to the router.
//   app/(main)/page.tsx         →  /
//   app/(main)/settings/page.tsx →  /settings
// ─────────────────────────────────────────────────────────────────────────────

import { useEffect }                 from 'react';
import { useRouter, usePathname }    from 'next/navigation';
import { useAuth }                   from '@/context/AuthContext';
import Sidebar                       from '@/components/Sidebar';
import Navbar                        from '@/components/Navbar';

export default function MainLayout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const router   = useRouter();
  const pathname = usePathname();

  // ── Auth guard ─────────────────────────────────────────────────────────────
  // Wait until the session check is complete; then redirect unauthenticated
  // visitors to /login, preserving the intended path as a ?next= param so
  // the login page can send them back after authentication.

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      const next = encodeURIComponent(pathname);
      router.replace(`/login?next=${next}`);
    }
  }, [isLoading, isAuthenticated, pathname, router]);

  // ── Loading state ──────────────────────────────────────────────────────────
  // Render a neutral full-screen spinner while the session hydrates.
  // This prevents a flash of the layout for unauthenticated users.

  if (isLoading || !isAuthenticated) {
    return (
      <div
        style={{
          minHeight:      '100vh',
          display:        'flex',
          flexDirection:  'column',
          alignItems:     'center',
          justifyContent: 'center',
          gap:            '1rem',
          backgroundColor: 'var(--bg-secondary, #f5f7fa)',
          color:          'var(--text-secondary, #888)',
          fontSize:       '0.95rem',
        }}
      >
        {/* Simple CSS spinner — no external lib required */}
        <span
          style={{
            width:        '36px',
            height:       '36px',
            borderRadius: '50%',
            border:       '3px solid var(--border-color, #e0e0e0)',
            borderTopColor: 'var(--primary, #0066cc)',
            display:      'inline-block',
            animation:    'spin 0.75s linear infinite',
          }}
        />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        <span>Loading StudyHub…</span>
      </div>
    );
  }

  // ── Authenticated shell ────────────────────────────────────────────────────
  return (
    <div className="app-shell">

      {/* Left navigation */}
      <Sidebar activePath={pathname} />

      {/* Right column: top bar + page content */}
      <div className="app-main">
        <Navbar />
        <main className="app-content">
          {children}
        </main>
      </div>

    </div>
  );
}
