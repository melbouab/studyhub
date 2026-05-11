'use client';

import { useState, useEffect } from 'react';
import { adminApi } from '@/lib/api';

export default function AdminDashboard() {
  const [stats, setStats] = useState({ totalUsers: 0, totalPosts: 0, totalModules: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi.getStats()
      .then(setStats)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div>Loading dashboard...</div>;

  return (
    <div>
      <h1 style={{ marginBottom: '2rem', color: '#1a1a1a', fontSize: '2.5rem' }}>Platform Overview</h1>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '2rem', marginBottom: '3rem' }}>
        <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', border: '1px solid #eaeaea', borderLeft: '4px solid #0066cc' }}>
          <div style={{ color: '#666', fontSize: '1.1rem', fontWeight: '600', marginBottom: '0.5rem' }}>Total Users</div>
          <div style={{ fontSize: '3rem', fontWeight: 'bold', color: '#1a1a1a' }}>{stats.totalUsers}</div>
        </div>
        <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', border: '1px solid #eaeaea', borderLeft: '4px solid #2ea44f' }}>
          <div style={{ color: '#666', fontSize: '1.1rem', fontWeight: '600', marginBottom: '0.5rem' }}>Total Posts</div>
          <div style={{ fontSize: '3rem', fontWeight: 'bold', color: '#1a1a1a' }}>{stats.totalPosts}</div>
        </div>
        <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', border: '1px solid #eaeaea', borderLeft: '4px solid #d73a49' }}>
          <div style={{ color: '#666', fontSize: '1.1rem', fontWeight: '600', marginBottom: '0.5rem' }}>Active Modules</div>
          <div style={{ fontSize: '3rem', fontWeight: 'bold', color: '#1a1a1a' }}>{stats.totalModules}</div>
        </div>
      </div>

      <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', border: '1px solid #eaeaea' }}>
        <h2 style={{ marginBottom: '1.5rem', color: '#1a1a1a' }}>Quick Actions</h2>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button style={{ padding: '0.8rem 1.5rem', backgroundColor: '#f0f7ff', color: '#0066cc', border: '1px solid #0066cc', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}>+ Add New Module</button>
          <button style={{ padding: '0.8rem 1.5rem', backgroundColor: '#fff0f0', color: '#d73a49', border: '1px solid #d73a49', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}>Review Reported Content</button>
        </div>
      </div>
    </div>
  );
}
