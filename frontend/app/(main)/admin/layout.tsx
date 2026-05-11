'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useEffect } from 'react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && (!isAuthenticated || user?.role !== 'ADMIN')) {
      router.push('/');
    }
  }, [isAuthenticated, isLoading, user, router]);

  if (isLoading || !isAuthenticated || user?.role !== 'ADMIN') {
    return <div style={{ padding: '4rem', textAlign: 'center', fontSize: '1.2rem', color: '#666' }}>Verifying access...</div>;
  }

  return (
    <div style={{ display: 'flex', minHeight: 'calc(100vh - 70px)' }}>
      {/* Admin Sidebar */}
      <aside style={{ width: '250px', backgroundColor: '#1a1a1a', color: 'white', padding: '2rem 1rem' }}>
        <h2 style={{ paddingLeft: '1rem', marginBottom: '2rem', fontSize: '1.2rem', color: '#888', textTransform: 'uppercase', letterSpacing: '1px' }}>Admin Panel</h2>
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <Link href="/admin/dashboard" style={{ color: 'white', textDecoration: 'none', padding: '0.8rem 1rem', borderRadius: '8px', backgroundColor: '#333' }}>
            Dashboard Stats
          </Link>
          <Link href="/admin/users" style={{ color: '#ccc', textDecoration: 'none', padding: '0.8rem 1rem', borderRadius: '8px' }} onMouseEnter={e => e.currentTarget.style.backgroundColor = '#333'} onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}>
            User Management
          </Link>
          <Link href="/admin/posts" style={{ color: '#ccc', textDecoration: 'none', padding: '0.8rem 1rem', borderRadius: '8px' }} onMouseEnter={e => e.currentTarget.style.backgroundColor = '#333'} onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}>
            Content Moderation
          </Link>
        </nav>
      </aside>

      {/* Main Content */}
      <main style={{ flex: 1, backgroundColor: '#f4f7f9', padding: '3rem' }}>
        {children}
      </main>
    </div>
  );
}
