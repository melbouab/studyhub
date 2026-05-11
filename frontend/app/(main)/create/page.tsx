'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter }    from 'next/navigation';
import Link             from 'next/link';
import { useAuth }      from '@/context/AuthContext';
import { modulesApi, usersApi } from '@/lib/api';
import type { StudyModule, UserModuleGrade } from '@/types';
import styles from './create.module.css';

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

/** Returns true when a grade qualifies the user to post in that module. */
const qualifies = (grade: number | undefined): boolean =>
  grade !== undefined && grade > 14;

/** Checks all four required profile fields. */
const isProfileComplete = (user: ReturnType<typeof useAuth>['user']): boolean =>
  Boolean(
    user?.firstName?.trim() &&
    user?.lastName?.trim()  &&
    user?.major?.trim()     &&
    user?.semester?.trim()
  );

// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────

export default function CreatePostPage() {
  const router      = useRouter();
  const { user }    = useAuth();

  // ── Form state ─────────────────────────────────────────────────────────────
  const [title,       setTitle]       = useState('');
  const [body,        setBody]        = useState('');
  const [moduleId,    setModuleId]    = useState<string>('');
  const [file,        setFile]        = useState<File | null>(null);
  const [submitting,  setSubmitting]  = useState(false);
  const [error,       setError]       = useState('');
  const [success,     setSuccess]     = useState(false);

  // ── Data ───────────────────────────────────────────────────────────────────
  const [modules,     setModules]     = useState<StudyModule[]>([]);
  const [grades,      setGrades]      = useState<UserModuleGrade[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  // ── Profile gate ───────────────────────────────────────────────────────────
  // Computed synchronously from context — no extra fetch needed.
  const profileOk = isProfileComplete(user);

  // ── Fetch modules + user grades in parallel ────────────────────────────────
  const loadData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [allModules, myGrades] = await Promise.all([
        modulesApi.getAll(),
        usersApi.getMyGrades(),
      ]);
      setModules(allModules);
      setGrades(myGrades);
    } catch (e) {
      console.error('Failed to load modules/grades:', e);
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // ── Build a grade lookup map for O(1) access in the dropdown ──────────────
  const gradeMap = new Map<number, number>(
    grades.map(g => [g.moduleId, g.grade])
  );

  // ── Submit ─────────────────────────────────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileOk) return;           // double-safety: form is hidden anyway
    setError('');
    setSubmitting(true);

    try {
      const formData = new FormData();

      // "data" part — JSON matching CreatePostRequest
      const requestBody = {
        title,
        body:     body   || null,
        moduleId: moduleId ? Number(moduleId) : null,
        fileUrl:  null,
        fileType: null,
        fileSize: null,
        fileName: null,
      };
      formData.append(
        'data',
        new Blob([JSON.stringify(requestBody)], { type: 'application/json' })
      );

      if (file) {
        formData.append('file', file);
      }

      const BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080/api';
      const res = await fetch(`${BASE}/posts`, {
        method:      'POST',
        credentials: 'include',
        body:        formData,
        // Do NOT set Content-Type — browser sets multipart boundary automatically
      });

      if (!res.ok) {
        const text = await res.text();
        // Surface the backend's exact message (e.g. "Incomplete profile" / "Grade > 14 required")
        throw new Error(text || `HTTP ${res.status}`);
      }

      setSuccess(true);
      setTimeout(() => router.push('/'), 1200);

    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to create post.');
    } finally {
      setSubmitting(false);
    }
  };

  // ── Missing profile fields list (for the warning box detail) ──────────────
  const missingFields = [];
  if (!user?.major?.trim())    missingFields.push('Major');
  if (!user?.semester?.trim()) missingFields.push('Semester');
  if (!user?.firstName?.trim()) missingFields.push('First name');
  if (!user?.lastName?.trim())  missingFields.push('Last name');

  // ─────────────────────────────────────────────────────────────────────────
  // Render
  // ─────────────────────────────────────────────────────────────────────────

  return (
    <div className={styles.container}>
      <div className={styles.card}>

        <h1 className={styles.title}>Create a New Post</h1>
        <p className={styles.subtitle}>
          Share a summary or study material with your peers.
        </p>

        {/* ── 1. PROFILE INCOMPLETE BLOCK ─────────────────────────────────── */}
        {!profileOk && (
          <div
            role="alert"
            style={{
              backgroundColor: '#fff8e6',
              border:          '1.5px solid #f59e0b',
              borderRadius:    '12px',
              padding:         '1.25rem 1.5rem',
              marginBottom:    '1.5rem',
              display:         'flex',
              flexDirection:   'column',
              gap:             '0.75rem',
            }}
          >
            {/* Icon + headline */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <span style={{ fontSize: '1.4rem' }}>⚠️</span>
              <strong style={{ fontSize: '1.05rem', color: '#92400e' }}>
                Complete your profile to post
              </strong>
            </div>

            {/* Detail */}
            <p style={{ margin: 0, color: '#78350f', fontSize: '0.92rem', lineHeight: 1.5 }}>
              You must fill in all required profile fields before you can share content.
              {missingFields.length > 0 && (
                <>
                  {' '}Missing:{' '}
                  <strong>{missingFields.join(', ')}</strong>.
                </>
              )}
            </p>

            {/* CTA */}
            <Link
              href="/settings"
              style={{
                display:         'inline-flex',
                alignItems:      'center',
                gap:             '0.4rem',
                alignSelf:       'flex-start',
                backgroundColor: '#f59e0b',
                color:           '#1c1917',
                fontWeight:      700,
                fontSize:        '0.9rem',
                padding:         '0.55rem 1.1rem',
                borderRadius:    '8px',
                textDecoration:  'none',
                transition:      'background 0.2s',
              }}
            >
              → Go to Settings
            </Link>
          </div>
        )}

        {/* ── 2. POST FORM (hidden when profile incomplete) ─────────────────── */}
        {profileOk && (
          <>
            {/* Generic API error */}
            {error && (
              <div
                role="alert"
                style={{
                  backgroundColor: '#fef2f2',
                  border:          '1px solid #fca5a5',
                  borderRadius:    '8px',
                  color:           '#991b1b',
                  padding:         '0.85rem 1.1rem',
                  marginBottom:    '1.25rem',
                  fontSize:        '0.9rem',
                  display:         'flex',
                  gap:             '0.5rem',
                }}
              >
                <span>❌</span> {error}
              </div>
            )}

            {/* Success flash */}
            {success && (
              <div
                style={{
                  backgroundColor: '#f0fdf4',
                  border:          '1px solid #86efac',
                  borderRadius:    '8px',
                  color:           '#166534',
                  padding:         '0.85rem 1.1rem',
                  marginBottom:    '1.25rem',
                  fontSize:        '0.9rem',
                  display:         'flex',
                  gap:             '0.5rem',
                }}
              >
                <span>✅</span> Post published! Redirecting…
              </div>
            )}

            <form onSubmit={handleSubmit} className={styles.form}>

              {/* Title */}
              <div className={styles.formGroup}>
                <label htmlFor="title">
                  Title <span className={styles.required}>*</span>
                </label>
                <input
                  id="title"
                  type="text"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="E.g., Chapter 5 Summary: Thermodynamics"
                  required
                  disabled={submitting}
                />
              </div>

              {/* Body */}
              <div className={styles.formGroup}>
                <label htmlFor="body">Content / Summary</label>
                <textarea
                  id="body"
                  value={body}
                  onChange={e => setBody(e.target.value)}
                  placeholder="Write your summary, key points, or notes here…"
                  rows={6}
                  disabled={submitting}
                />
              </div>

              {/* Module dropdown — grade-aware ───────────────────────────── */}
              <div className={styles.formGroup}>
                <label htmlFor="moduleId">
                  Module
                  <span
                    style={{
                      marginLeft:     '0.5rem',
                      fontSize:       '0.78rem',
                      color:          '#888',
                      fontWeight:     400,
                    }}
                  >
                    (disabled options require a grade &gt; 14)
                  </span>
                </label>

                {loadingData ? (
                  <select id="moduleId" disabled>
                    <option>Loading modules…</option>
                  </select>
                ) : (
                  <select
                    id="moduleId"
                    value={moduleId}
                    onChange={e => setModuleId(e.target.value)}
                    disabled={submitting}
                  >
                    <option value="">— No module (general post) —</option>

                    {modules.map(m => {
                      const grade   = gradeMap.get(m.id);
                      const allowed = qualifies(grade);
                      const gradeLabel = grade !== undefined
                        ? ` — your grade: ${grade}/20`
                        : '';
                      return (
                        <option
                          key={m.id}
                          value={String(m.id)}
                          disabled={!allowed}
                          style={{ color: allowed ? 'inherit' : '#aaa' }}
                        >
                          {allowed
                            ? `${m.title} (${m.subject})${gradeLabel}`
                            : `🔒 ${m.title} — Requires Grade > 14${gradeLabel}`
                          }
                        </option>
                      );
                    })}
                  </select>
                )}

                {/* Contextual hint when a locked module is accidentally selected via keyboard */}
                {moduleId && !qualifies(gradeMap.get(Number(moduleId))) && (
                  <p style={{ margin: '0.3rem 0 0', fontSize: '0.8rem', color: '#dc2626' }}>
                    You need a grade &gt; 14 for this module.{' '}
                    <Link href="/settings" style={{ color: '#dc2626', fontWeight: 600 }}>
                      Add your grade in Settings →
                    </Link>
                  </p>
                )}
              </div>

              {/* File upload */}
              <div className={styles.formGroup}>
                <label htmlFor="file">Attach a File (optional)</label>
                <input
                  id="file"
                  type="file"
                  accept=".pdf,.doc,.docx,.ppt,.pptx,image/*"
                  onChange={e => setFile(e.target.files?.[0] ?? null)}
                  disabled={submitting}
                />
                {file && (
                  <span style={{ fontSize: '0.82rem', color: '#555', marginTop: '0.25rem' }}>
                    Selected: {file.name} ({(file.size / 1024).toFixed(0)} KB)
                  </span>
                )}
              </div>

              {/* Actions */}
              <div className={styles.actions}>
                <button
                  type="button"
                  onClick={() => router.back()}
                  className={styles.cancelBtn}
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={styles.submitBtn}
                  disabled={
                    submitting ||
                    !title.trim() ||
                    // Block if a locked module is selected
                    (Boolean(moduleId) && !qualifies(gradeMap.get(Number(moduleId))))
                  }
                >
                  {submitting ? 'Publishing…' : 'Publish Post'}
                </button>
              </div>

            </form>
          </>
        )}
      </div>
    </div>
  );
}
