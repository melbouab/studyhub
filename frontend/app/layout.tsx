import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';

// ─────────────────────────────────────────────────────────────────────────────
// Root Layout — app/layout.tsx
//
// Responsibility: ONLY global infrastructure.
//   • <html> / <body> shell
//   • Global CSS
//   • AuthProvider  (session state available to every route)
//
// Deliberately has NO Navbar, Sidebar, or any UI chrome.
// Each route group provides its own layout for that chrome.
// ─────────────────────────────────────────────────────────────────────────────

export const metadata: Metadata = {
  title:       'StudyHub – Learn Together',
  description: 'A collaborative academic platform for students and teachers.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
