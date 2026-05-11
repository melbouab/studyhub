'use client';

import '@/styles/navbar.css';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useState, useEffect, useRef, useCallback } from 'react';
import { modulesApi, usersApi } from '@/lib/api';
import { StudyModule, UserModuleGrade } from '@/types';
import Notifications from './Notifications';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const router = useRouter();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any>(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Share Resource modal state
  const [showModal, setShowModal] = useState(false);
  const [modules, setModules] = useState<StudyModule[]>([]);
  const [grades, setGrades] = useState<UserModuleGrade[]>([]);
  const [postTitle, setPostTitle] = useState('');
  const [postBody, setPostBody] = useState('');
  const [postModuleId, setPostModuleId] = useState<number | ''>('');
  const [postFile, setPostFile] = useState<File | null>(null);
  const [postError, setPostError] = useState('');
  const [isPosting, setIsPosting] = useState(false);

  // Notification count for sidebar sync (passed up if needed)
  const [, setNotifCount] = useState(0);
  const handleNotifCountChange = useCallback((c: number) => setNotifCount(c), []);

  // Search debounce
  useEffect(() => {
    if (!searchQuery.trim()) { setSearchResults(null); setShowDropdown(false); return; }
    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080/api'}/search?query=${encodeURIComponent(searchQuery)}`, { credentials: 'include' });
        if (res.ok) { setSearchResults(await res.json()); setShowDropdown(true); }
      } catch (err) { console.error('Search failed', err); }
      finally { setIsSearching(false); }
    }, 400);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Close search dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) setShowDropdown(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch modules + grades when modal opens
  useEffect(() => {
    if (!showModal) return;
    modulesApi.getAll().then(setModules).catch(console.error);
    usersApi.getMyGrades().then(setGrades).catch(console.error);
  }, [showModal]);

  const handleLogout = async () => { await logout(); router.push('/login'); };

  // Grade helpers
  const getGrade = (modId: number): number | null => {
    const g = grades.find((gr) => gr.moduleId === modId);
    return g ? g.grade : null;
  };
  const isModuleUnlocked = (modId: number): boolean => {
    const g = getGrade(modId);
    return g !== null && g > 14;
  };

  const profileComplete = !!(user?.major && user?.semester);

  // Submit post
  const handlePostSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!postTitle.trim()) return;
    setIsPosting(true);
    setPostError('');
    try {
      const formData = new FormData();
      formData.append('data', new Blob([JSON.stringify({ title: postTitle, body: postBody, moduleId: postModuleId || null })], { type: 'application/json' }));
      if (postFile) formData.append('file', postFile);
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080/api'}/posts`, { method: 'POST', credentials: 'include', body: formData });
      if (!res.ok) {
        let msg = '';
        try { const d = await res.json(); msg = d.message || d.error || ''; } catch { try { msg = await res.text(); } catch {} }
        setPostError(msg || 'Failed to create post.');
        return;
      }
      setPostTitle(''); setPostBody(''); setPostModuleId(''); setPostFile(null); setPostError('');
      setShowModal(false);
      router.refresh();
    } catch { setPostError('Network error. Please try again.'); }
    finally { setIsPosting(false); }
  };

  return (
    <>
      <nav className="navbar">
        {/* Search */}
        <div className="navbar__search" style={{ position: 'relative' }} ref={dropdownRef}>
          <span className="navbar__search-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          </span>
          <input className="navbar__search-input" type="text" placeholder="Search posts, modules, people…" aria-label="Search" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} onFocus={() => { if (searchResults) setShowDropdown(true); }} />

          {showDropdown && (
            <div style={{ position: 'absolute', top: '100%', left: 0, width: '400px', backgroundColor: 'white', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.15)', zIndex: 1000, marginTop: '8px', maxHeight: '500px', overflowY: 'auto', border: '1px solid #eaeaea' }}>
              {isSearching ? (
                <div style={{ padding: '2rem', textAlign: 'center', color: '#666' }}>Searching...</div>
              ) : searchResults && (searchResults.posts.length > 0 || searchResults.users.length > 0 || searchResults.modules.length > 0) ? (
                <>
                  {searchResults.modules.length > 0 && (
                    <div style={{ padding: '0.8rem', borderBottom: '1px solid #eee' }}>
                      <div style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#888', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Modules</div>
                      {searchResults.modules.slice(0, 3).map((m: any) => (
                        <div key={m.id} style={{ padding: '0.6rem 0.8rem', cursor: 'pointer', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '0.8rem' }}><span style={{ fontSize: '1.2rem' }}>📘</span><span style={{ fontWeight: '500', color: '#333' }}>{m.title}</span></div>
                      ))}
                    </div>
                  )}
                  {searchResults.users.length > 0 && (
                    <div style={{ padding: '0.8rem', borderBottom: '1px solid #eee' }}>
                      <div style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#888', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>People</div>
                      {searchResults.users.slice(0, 3).map((u: any) => (
                        <div key={u.id} style={{ padding: '0.6rem 0.8rem', cursor: 'pointer', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '0.8rem' }}><span style={{ fontSize: '1.2rem' }}>👤</span><span style={{ fontWeight: '500', color: '#333' }}>{u.firstName} {u.lastName}</span></div>
                      ))}
                    </div>
                  )}
                  {searchResults.posts.length > 0 && (
                    <div style={{ padding: '0.8rem' }}>
                      <div style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#888', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Posts</div>
                      {searchResults.posts.slice(0, 4).map((p: any) => (
                        <div key={p.id} style={{ padding: '0.6rem 0.8rem', cursor: 'pointer', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '0.8rem' }}><span style={{ fontSize: '1.2rem' }}>📝</span><span style={{ fontWeight: '500', color: '#333' }}>{p.title}</span></div>
                      ))}
                    </div>
                  )}
                  <div style={{ padding: '1rem', textAlign: 'center', borderTop: '1px solid #eee', color: '#0066cc', cursor: 'pointer', fontWeight: 'bold' }} onClick={() => { setShowDropdown(false); router.push(`/search?q=${searchQuery}`); }}>View all results for &quot;{searchQuery}&quot;</div>
                </>
              ) : (
                <div style={{ padding: '2rem', textAlign: 'center', color: '#666' }}>No results found for &quot;{searchQuery}&quot;</div>
              )}
            </div>
          )}
        </div>

        <div className="navbar__spacer" />

        <div className="navbar__actions" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {isAuthenticated ? (
            <>
              <Notifications onCountChange={handleNotifCountChange} />

              <button className="navbar__icon-btn" title="Bookmarks" aria-label="Bookmarks">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
              </button>

              <button className="navbar__cta" aria-label="Share resource" onClick={() => setShowModal(true)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                Share Resource
              </button>

              <div style={{ marginLeft: '1rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <Link href={`/profile/${user?.id}`} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', textDecoration: 'none', cursor: 'pointer', padding: '0.4rem', borderRadius: '8px', transition: 'background-color 0.2s' }}>
                  {user?.avatarUrl ? (
                    <img src={user.avatarUrl} alt="avatar" style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #0066cc' }} />
                  ) : (
                    <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: '#0066cc', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>{user?.firstName?.[0]}{user?.lastName?.[0]}</div>
                  )}
                  <span style={{ fontWeight: '600', color: '#333' }}>{user?.firstName}</span>
                </Link>
                <Link href="/settings" title="Settings" style={{ color: '#666', display: 'flex', alignItems: 'center', padding: '0.4rem', borderRadius: '8px' }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
                </Link>
                <button onClick={handleLogout} style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#d73a49', fontWeight: 'bold', padding: '0.4rem 0.8rem', borderRadius: '6px' }}>Logout</button>
              </div>
            </>
          ) : (
            <div style={{ display: 'flex', gap: '1rem' }}>
              <Link href="/login" style={{ textDecoration: 'none', color: '#333', fontWeight: '500', padding: '0.5rem 1rem' }}>Login</Link>
              <Link href="/register" style={{ textDecoration: 'none', color: 'white', backgroundColor: '#0066cc', padding: '0.5rem 1rem', borderRadius: '6px', fontWeight: '500' }}>Register</Link>
            </div>
          )}
        </div>
      </nav>

      {/* ── Share Resource Modal ──────────────────────────────────── */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={() => setShowModal(false)}>
          <div style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(4px)' }} />
          <div onClick={(e) => e.stopPropagation()} style={{ position: 'relative', width: '100%', maxWidth: '540px', backgroundColor: '#fff', borderRadius: '16px', boxShadow: '0 20px 60px rgba(0,0,0,0.2)', padding: '2rem', animation: 'modalIn 0.25s ease-out' }}>
            <style>{`@keyframes modalIn { from { opacity:0; transform:translateY(12px) scale(.97); } to { opacity:1; transform:translateY(0) scale(1); } }`}</style>

            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 700, color: '#1a1d2e' }}>Share Resource</h2>
              <button onClick={() => setShowModal(false)} style={{ width: '32px', height: '32px', borderRadius: '8px', border: 'none', backgroundColor: '#f3f4f6', color: '#6b7280', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', transition: 'background 0.15s' }}>✕</button>
            </div>

            {!profileComplete ? (
              <div style={{ padding: '1.2rem', borderRadius: '12px', background: 'linear-gradient(135deg,#fef3c7,#fef9c3)', border: '1px solid #fbbf24' }}>
                <p style={{ margin: 0, fontWeight: 600, color: '#92400e', fontSize: '0.92rem' }}>⚠️ Complete your profile first</p>
                <p style={{ margin: '0.35rem 0 0', color: '#a16207', fontSize: '0.85rem' }}>Set your <strong>major</strong> and <strong>semester</strong> in Settings before posting.</p>
                <Link href="/settings" onClick={() => setShowModal(false)} style={{ display: 'inline-block', marginTop: '0.6rem', padding: '0.4rem 0.9rem', borderRadius: '6px', backgroundColor: '#d97706', color: '#fff', fontSize: '0.82rem', fontWeight: 600, textDecoration: 'none' }}>Go to Settings →</Link>
              </div>
            ) : (
              <form onSubmit={handlePostSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                {postError && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.65rem 0.9rem', borderRadius: '8px', background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', fontSize: '0.85rem' }}>
                    <span>🚫</span><span style={{ flex: 1 }}>{postError}</span>
                    <button type="button" onClick={() => setPostError('')} style={{ background: 'none', border: 'none', color: '#b91c1c', cursor: 'pointer', fontSize: '1rem' }}>×</button>
                  </div>
                )}

                <input type="text" placeholder="Title — what do you want to share?" value={postTitle} onChange={(e) => setPostTitle(e.target.value)} required disabled={isPosting} style={{ padding: '0.75rem', border: '1px solid #e5e7ef', borderRadius: '10px', fontSize: '0.95rem', outline: 'none', transition: 'border-color 0.2s' }} onFocus={(e) => e.currentTarget.style.borderColor = '#4f6ef7'} onBlur={(e) => e.currentTarget.style.borderColor = '#e5e7ef'} />

                <textarea placeholder="Add more details (optional)" value={postBody} onChange={(e) => setPostBody(e.target.value)} disabled={isPosting} rows={4} style={{ padding: '0.75rem', border: '1px solid #e5e7ef', borderRadius: '10px', fontSize: '0.92rem', resize: 'vertical', outline: 'none', transition: 'border-color 0.2s' }} onFocus={(e) => e.currentTarget.style.borderColor = '#4f6ef7'} onBlur={(e) => e.currentTarget.style.borderColor = '#e5e7ef'} />

                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer', padding: '0.5rem 0.9rem', backgroundColor: '#f3f4f6', borderRadius: '8px', fontSize: '0.85rem', fontWeight: 500, transition: 'background 0.15s' }}>
                    📎 Attach File
                    <input type="file" onChange={(e) => setPostFile(e.target.files?.[0] || null)} style={{ display: 'none' }} />
                  </label>
                  {postFile && <span style={{ fontSize: '0.82rem', color: '#6b7280' }}>{postFile.name}</span>}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.2rem' }}>
                  <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                    <select value={postModuleId} onChange={(e) => setPostModuleId(e.target.value ? Number(e.target.value) : '')} disabled={isPosting} style={{ flex: 1, padding: '0.6rem', border: '1px solid #e5e7ef', borderRadius: '8px', backgroundColor: 'white', cursor: 'pointer', fontSize: '0.88rem' }}>
                      <option value="" disabled>Select a Module (Required)</option>
                      {modules.map((m) => {
                        const grade = getGrade(m.id);
                        const unlocked = isModuleUnlocked(m.id);
                        const label = unlocked ? `${m.title} (Grade: ${grade})` : grade !== null ? `${m.title} (Grade: ${grade} — Requires > 14)` : `${m.title} (Requires Grade > 14)`;
                        return <option key={m.id} value={m.id} disabled={!unlocked}>{label}</option>;
                      })}
                    </select>

                    <button type="submit" disabled={isPosting || !postTitle.trim() || !postModuleId} style={{ padding: '0.6rem 1.4rem', background: 'linear-gradient(135deg, #4f6ef7, #6366f1)', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 600, fontSize: '0.9rem', cursor: isPosting || !postTitle.trim() || !postModuleId ? 'not-allowed' : 'pointer', opacity: isPosting || !postTitle.trim() || !postModuleId ? 0.6 : 1, transition: 'opacity 0.15s' }}>
                      {isPosting ? 'Posting…' : 'Post'}
                    </button>
                  </div>
                  {!postModuleId && (
                    <div style={{ fontSize: '0.8rem', color: '#d97706', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                      You must validate this module with a grade &gt; 14 to share resources.
                    </div>
                  )}
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
