'use client';

import { useState, useEffect } from 'react';
import { useAuth }             from '@/context/AuthContext';
import { modulesApi, usersApi } from '@/lib/api';
import { StudyModule, UserModuleGrade } from '@/types';
import Link                    from 'next/link';

export default function CreatePost({ onPostCreated }: { onPostCreated?: () => void }) {
  const { user } = useAuth();

  const [title, setTitle]       = useState('');
  const [body, setBody]         = useState('');
  const [moduleId, setModuleId] = useState<number | ''>('');
  const [modules, setModules]   = useState<StudyModule[]>([]);
  const [grades, setGrades]     = useState<UserModuleGrade[]>([]);
  const [file, setFile]         = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    modulesApi.getAll().then(setModules).catch(console.error);
    usersApi.getMyGrades().then(setGrades).catch(console.error);
  }, []);

  // ── Profile completeness check ──────────────────────────────────────────
  const profileComplete = !!(user?.major && user?.semester);

  // ── Grade lookup helper ─────────────────────────────────────────────────
  const getGrade = (modId: number): number | null => {
    const g = grades.find((gr) => gr.moduleId === modId);
    return g ? g.grade : null;
  };

  const isModuleUnlocked = (modId: number): boolean => {
    const g = getGrade(modId);
    return g !== null && g > 14;
  };

  // ── Submit ──────────────────────────────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setIsSubmitting(true);
    setErrorMsg('');

    try {
      const formData = new FormData();
      formData.append('data', new Blob([JSON.stringify({
        title,
        body,
        moduleId: moduleId || null
      })], { type: 'application/json' }));

      if (file) {
        formData.append('file', file);
      }

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080/api'}/posts`, {
        method: 'POST',
        credentials: 'include',
        body: formData
      });

      if (!res.ok) {
        // Try to extract the server's error message
        let serverMsg = '';
        try {
          const errData = await res.json();
          serverMsg = errData.message || errData.error || '';
        } catch {
          try {
            serverMsg = await res.text();
          } catch { /* ignore */ }
        }

        if (res.status === 400) {
          setErrorMsg(serverMsg || 'Incomplete profile. Please complete your profile in Settings first.');
        } else if (res.status === 403) {
          setErrorMsg(serverMsg || 'You need a grade > 14 in this module to post.');
        } else {
          setErrorMsg(serverMsg || 'Failed to create post. Please try again.');
        }
        return;
      }

      setTitle('');
      setBody('');
      setModuleId('');
      setFile(null);
      setErrorMsg('');
      if (onPostCreated) onPostCreated();
    } catch (err) {
      console.error(err);
      setErrorMsg('Network error. Please check your connection and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // ── Profile incomplete — show warning ───────────────────────────────────
  if (!profileComplete) {
    return (
      <div
        className="feed__compose"
        style={{
          display: 'block',
          padding: '1.25rem',
          backgroundColor: 'white',
          borderRadius: '12px',
          marginBottom: '1rem',
          boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: '0.75rem',
            padding: '1rem',
            borderRadius: '10px',
            background: 'linear-gradient(135deg, #fef3c7, #fef9c3)',
            border: '1px solid #fbbf24',
          }}
        >
          <span style={{ fontSize: '1.3rem', flexShrink: 0, lineHeight: 1 }}>⚠️</span>
          <div style={{ flex: 1 }}>
            <p style={{ margin: 0, fontWeight: 600, color: '#92400e', fontSize: '0.92rem' }}>
              Complete your profile to start posting
            </p>
            <p style={{ margin: '0.35rem 0 0', color: '#a16207', fontSize: '0.85rem', lineHeight: 1.5 }}>
              Your <strong>major</strong> and <strong>semester</strong> must be set before you can
              share content. This helps the community trust your contributions.
            </p>
            <Link
              href="/settings"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.3rem',
                marginTop: '0.6rem',
                padding: '0.4rem 0.9rem',
                borderRadius: '6px',
                backgroundColor: '#d97706',
                color: '#fff',
                fontSize: '0.82rem',
                fontWeight: 600,
                textDecoration: 'none',
                transition: 'background-color 0.2s',
              }}
            >
              Go to Settings →
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ── Full create-post form ───────────────────────────────────────────────
  return (
    <div
      className="feed__compose"
      style={{
        display: 'block',
        padding: '1rem',
        backgroundColor: 'white',
        borderRadius: '12px',
        marginBottom: '1rem',
        boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
      }}
    >
      {/* Error message from server */}
      {errorMsg && (
        <div
          role="alert"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.65rem 0.9rem',
            marginBottom: '0.75rem',
            borderRadius: '8px',
            background: '#fef2f2',
            border: '1px solid #fecaca',
            color: '#b91c1c',
            fontSize: '0.85rem',
          }}
        >
          <span style={{ flexShrink: 0 }}>🚫</span>
          <span>{errorMsg}</span>
          <button
            type="button"
            onClick={() => setErrorMsg('')}
            style={{
              marginLeft: 'auto',
              background: 'none',
              border: 'none',
              color: '#b91c1c',
              cursor: 'pointer',
              fontSize: '1rem',
              lineHeight: 1,
              padding: '0 0.2rem',
            }}
            aria-label="Dismiss error"
          >
            ×
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
        <input
          id="create-post-title"
          type="text"
          placeholder="What do you want to share or discuss?"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          style={{
            padding: '0.8rem',
            border: '1px solid #e1e4e8',
            borderRadius: '6px',
            width: '100%',
            fontSize: '1rem',
          }}
        />
        <textarea
          id="create-post-body"
          placeholder="Add more details (optional)"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          style={{
            padding: '0.8rem',
            border: '1px solid #e1e4e8',
            borderRadius: '6px',
            width: '100%',
            minHeight: '80px',
            resize: 'vertical',
            fontSize: '0.95rem',
          }}
        />

        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              cursor: 'pointer',
              padding: '0.5rem 1rem',
              backgroundColor: '#f0f0f0',
              borderRadius: '6px',
              fontSize: '0.9rem',
            }}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
            </svg>
            Attach File
            <input
              type="file"
              onChange={(e) => setFile(e.target.files ? e.target.files[0] : null)}
              style={{ display: 'none' }}
            />
          </label>
          {file && <span style={{ fontSize: '0.85rem', color: '#666' }}>{file.name}</span>}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <select
              id="create-post-module"
              value={moduleId}
              onChange={(e) => {
                const val = e.target.value;
                setModuleId(val ? Number(val) : '');
              }}
              style={{
                padding: '0.6rem',
                border: '1px solid #e1e4e8',
                borderRadius: '6px',
                backgroundColor: 'white',
                cursor: 'pointer',
                minWidth: '200px',
              }}
            >
              <option value="" disabled>Select a Module (Required)</option>
              {modules.map((m) => {
                const grade = getGrade(m.id);
                const unlocked = isModuleUnlocked(m.id);
                const label = unlocked
                  ? `${m.title} (Grade: ${grade})`
                  : grade !== null
                    ? `${m.title} (Grade: ${grade} — Requires > 14)`
                    : `${m.title} (Requires Grade > 14)`;

                return (
                  <option key={m.id} value={m.id} disabled={!unlocked}>
                    {label}
                  </option>
                );
              })}
            </select>

            <button
              id="create-post-submit"
              type="submit"
              disabled={isSubmitting || !title.trim() || !moduleId}
              style={{
                padding: '0.6rem 1.5rem',
                backgroundColor: '#0066cc',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                fontWeight: 'bold',
                cursor: isSubmitting || !title.trim() || !moduleId ? 'not-allowed' : 'pointer',
                opacity: isSubmitting || !title.trim() || !moduleId ? 0.7 : 1,
              }}
            >
              {isSubmitting ? 'Posting...' : 'Post'}
            </button>
          </div>
          {!moduleId && (
            <div style={{ fontSize: '0.8rem', color: '#d97706', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
              You must validate this module with a grade &gt; 14 to share resources.
            </div>
          )}
        </div>
      </form>
    </div>
  );
}
