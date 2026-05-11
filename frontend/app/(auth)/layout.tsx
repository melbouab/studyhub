// ─────────────────────────────────────────────────────────────────────────────
// Auth Layout — app/(auth)/layout.tsx
//
// Covers: /login  /register
//
// Clean, full-viewport centered design — no Sidebar, no Navbar.
// The gradient background and animated orbs are handled by auth.css
// classes applied in each page's wrapper.
// ─────────────────────────────────────────────────────────────────────────────

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {children}
    </div>
  );
}
