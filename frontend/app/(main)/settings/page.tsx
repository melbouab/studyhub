'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth }   from '@/context/AuthContext';
import { usersApi, modulesApi } from '@/lib/api';
import type { StudyModule, UserModuleGrade } from '@/types';

// ─────────────────────────────────────────────────────────────────────────────
// Tiny shared sub-components
// ─────────────────────────────────────────────────────────────────────────────

function SectionHeader({ children }: { children: React.ReactNode }) {
  return (
    <h2
      style={{
        fontSize:      '1.15rem',
        fontWeight:    700,
        marginBottom:  '1.25rem',
        paddingBottom: '0.7rem',
        borderBottom:  '2px solid #f0f0f0',
        color:         '#222',
      }}
    >
      {children}
    </h2>
  );
}

function Toast({
  msg,
  type,
  onDismiss,
}: {
  msg: string;
  type: 'success' | 'error';
  onDismiss: () => void;
}) {
  const ok = type === 'success';
  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        position:        'fixed',
        top:             '1.25rem',
        right:           '1.25rem',
        zIndex:          9999,
        backgroundColor: ok ? '#f0fdf4' : '#fef2f2',
        border:          `1px solid ${ok ? '#86efac' : '#fca5a5'}`,
        color:           ok ? '#166534' : '#991b1b',
        borderRadius:    '10px',
        padding:         '0.9rem 1.2rem',
        fontWeight:      500,
        fontSize:        '0.9rem',
        boxShadow:       '0 4px 16px rgba(0,0,0,0.1)',
        display:         'flex',
        alignItems:      'center',
        gap:             '0.6rem',
        maxWidth:        '360px',
      }}
    >
      <span>{ok ? '✅' : '❌'}</span>
      <span style={{ flex: 1 }}>{msg}</span>
      <button
        onClick={onDismiss}
        style={{
          background: 'none',
          border:     'none',
          cursor:     'pointer',
          fontSize:   '1rem',
          color:      'inherit',
          opacity:    0.6,
        }}
        aria-label="Dismiss"
      >
        ×
      </button>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Shared field style
// ─────────────────────────────────────────────────────────────────────────────
const fieldStyle: React.CSSProperties = {
  padding:      '0.85rem',
  borderRadius: '8px',
  border:       '1px solid #ddd',
  fontSize:     '1rem',
  width:        '100%',
  boxSizing:    'border-box',
};

const labelStyle: React.CSSProperties = {
  fontSize:   '0.88rem',
  fontWeight: 600,
  color:      '#444',
};

const primaryBtn: React.CSSProperties = {
  padding:         '0.85rem 1.5rem',
  backgroundColor: '#0066cc',
  color:           'white',
  borderRadius:    '8px',
  border:          'none',
  fontWeight:      700,
  fontSize:        '1rem',
  cursor:          'pointer',
  transition:      'background 0.2s',
  alignSelf:       'flex-start',
};

// ─────────────────────────────────────────────────────────────────────────────
// Main component
// ─────────────────────────────────────────────────────────────────────────────

export default function SettingsPage() {
  const { user, refreshUser } = useAuth();

  // ── Toast ────────────────────────────────────────────────────────────────
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);
  const notify = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  // ── Profile fields ────────────────────────────────────────────────────────
  const [firstName, setFirstName] = useState('');
  const [lastName,  setLastName]  = useState('');
  const [major,     setMajor]     = useState('');
  const [semester,  setSemester]  = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    if (user) {
      setFirstName(user.firstName ?? '');
      setLastName(user.lastName  ?? '');
      setMajor(user.major        ?? '');
      setSemester(user.semester  ?? '');
    }
  }, [user]);

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await usersApi.updateProfile({ firstName, lastName, major, semester });
      await refreshUser();       // sync AuthContext so profile check in CreatePost updates
      notify('Profile saved successfully!');
    } catch {
      notify('Failed to save profile. Please try again.', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  // ── Profile completeness indicator ────────────────────────────────────────
  const missing = [
    !firstName.trim() && 'First name',
    !lastName.trim()  && 'Last name',
    !major.trim()     && 'Major',
    !semester.trim()  && 'Semester',
  ].filter(Boolean) as string[];

  // ── Avatar ────────────────────────────────────────────────────────────────
  const [avatar,       setAvatar]       = useState<File | null>(null);
  const [savingAvatar, setSavingAvatar] = useState(false);

  const handleAvatarUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!avatar) return;
    setSavingAvatar(true);
    try {
      const fd = new FormData();
      fd.append('file', avatar);
      await usersApi.updateAvatar(fd);
      await refreshUser();
      notify('Avatar updated!');
      setAvatar(null);
    } catch {
      notify('Failed to upload avatar.', 'error');
    } finally {
      setSavingAvatar(false);
    }
  };

  // ── Password ──────────────────────────────────────────────────────────────
  const [oldPassword,    setOldPassword]    = useState('');
  const [newPassword,    setNewPassword]    = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      notify('New password must be at least 6 characters.', 'error');
      return;
    }
    setSavingPassword(true);
    try {
      await usersApi.updatePassword({ oldPassword, newPassword });
      notify('Password updated successfully!');
      setOldPassword('');
      setNewPassword('');
    } catch {
      notify('Failed to change password. Check your current password.', 'error');
    } finally {
      setSavingPassword(false);
    }
  };

  // ── Grades ────────────────────────────────────────────────────────────────
  const [modules,       setModules]       = useState<StudyModule[]>([]);
  const [grades,        setGrades]        = useState<UserModuleGrade[]>([]);
  const [loadingGrades, setLoadingGrades] = useState(true);
  // Per-module input state: moduleId → input string value
  const [gradeInputs,   setGradeInputs]   = useState<Record<number, string>>({});
  const [savingGrade,   setSavingGrade]   = useState<number | null>(null);

  const loadGradeData = useCallback(async () => {
    setLoadingGrades(true);
    try {
      const [allModules, myGrades] = await Promise.all([
        modulesApi.getAll(),
        usersApi.getMyGrades(),
      ]);
      setModules(allModules);
      setGrades(myGrades);
      // Pre-fill inputs with existing grade values
      const inputs: Record<number, string> = {};
      myGrades.forEach(g => {
        inputs[g.moduleId] = String(g.grade);
      });
      setGradeInputs(inputs);
    } catch {
      notify('Failed to load grade data.', 'error');
    } finally {
      setLoadingGrades(false);
    }
  }, []);

  useEffect(() => {
    loadGradeData();
  }, [loadGradeData]);

  const gradeMap = new Map<number, number>(grades.map(g => [g.moduleId, g.grade]));

  const handleGradeSubmit = async (moduleId: number) => {
    const raw = gradeInputs[moduleId];
    const value = parseFloat(raw ?? '');

    if (isNaN(value) || value < 0 || value > 20) {
      notify('Grade must be a number between 0 and 20.', 'error');
      return;
    }

    setSavingGrade(moduleId);
    try {
      await modulesApi.submitGrade(moduleId, value);
      // Update local grade state optimistically
      setGrades(prev => {
        const idx = prev.findIndex(g => g.moduleId === moduleId);
        const mod = modules.find(m => m.id === moduleId)!;
        const updated: UserModuleGrade = {
          moduleId,
          moduleTitle: mod.title,
          subject:     mod.subject,
          grade:       value,
        };
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = updated;
          return next;
        }
        return [...prev, updated];
      });
      notify(`Grade saved for ${modules.find(m => m.id === moduleId)?.title ?? 'module'}.`);
    } catch {
      notify('Failed to save grade.', 'error');
    } finally {
      setSavingGrade(null);
    }
  };

  // ─────────────────────────────────────────────────────────────────────────
  // Render
  // ─────────────────────────────────────────────────────────────────────────

  const card: React.CSSProperties = {
    maxWidth:        '680px',
    margin:          '2.5rem auto',
    padding:         '2.5rem',
    backgroundColor: 'white',
    borderRadius:    '16px',
    boxShadow:       '0 6px 24px rgba(0,0,0,0.07)',
    border:          '1px solid #eaeaea',
  };

  const section: React.CSSProperties = {
    marginBottom: '3rem',
  };

  return (
    <div style={card}>
      {toast && (
        <Toast msg={toast.msg} type={toast.type} onDismiss={() => setToast(null)} />
      )}

      <h1 style={{ fontSize: '1.9rem', fontWeight: 800, color: '#111', marginBottom: '2.5rem' }}>
        Account Settings
      </h1>

      {/* ── AVATAR ─────────────────────────────────────────────────────────── */}
      <section style={section}>
        <SectionHeader>🖼️ Avatar</SectionHeader>
        <form
          onSubmit={handleAvatarUpload}
          style={{
            display:         'flex',
            gap:             '1rem',
            alignItems:      'center',
            backgroundColor: '#fafafa',
            padding:         '1.25rem',
            borderRadius:    '10px',
            border:          '1px solid #eee',
          }}
        >
          <input
            type="file"
            accept="image/*"
            onChange={e => setAvatar(e.target.files?.[0] ?? null)}
            style={{ flex: 1, fontSize: '0.9rem' }}
          />
          <button
            type="submit"
            disabled={!avatar || savingAvatar}
            style={{ ...primaryBtn, opacity: avatar && !savingAvatar ? 1 : 0.5 }}
          >
            {savingAvatar ? 'Uploading…' : 'Upload'}
          </button>
        </form>
      </section>

      {/* ── PROFILE ────────────────────────────────────────────────────────── */}
      <section style={section}>
        <SectionHeader>👤 Personal Information</SectionHeader>

        {/* Profile completeness banner */}
        {missing.length > 0 && (
          <div
            style={{
              backgroundColor: '#fff8e6',
              border:          '1px solid #f59e0b',
              borderRadius:    '8px',
              padding:         '0.75rem 1rem',
              marginBottom:    '1.25rem',
              fontSize:        '0.88rem',
              color:           '#92400e',
            }}
          >
            ⚠️ <strong>Profile incomplete.</strong> Missing: {missing.join(', ')}.
            {' '}These fields are required to create posts.
          </div>
        )}
        {missing.length === 0 && (
          <div
            style={{
              backgroundColor: '#f0fdf4',
              border:          '1px solid #86efac',
              borderRadius:    '8px',
              padding:         '0.75rem 1rem',
              marginBottom:    '1.25rem',
              fontSize:        '0.88rem',
              color:           '#166534',
            }}
          >
            ✅ Your profile is complete. You can create posts.
          </div>
        )}

        <form
          onSubmit={handleProfileSave}
          style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <label style={labelStyle}>First Name <span style={{ color: 'red' }}>*</span></label>
              <input style={fieldStyle} type="text" value={firstName}
                     onChange={e => setFirstName(e.target.value)} required />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <label style={labelStyle}>Last Name <span style={{ color: 'red' }}>*</span></label>
              <input style={fieldStyle} type="text" value={lastName}
                     onChange={e => setLastName(e.target.value)} required />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <label style={labelStyle}>Major <span style={{ color: 'red' }}>*</span></label>
              <input style={fieldStyle} type="text" value={major}
                     onChange={e => setMajor(e.target.value)} placeholder="e.g. Computer Science" />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <label style={labelStyle}>Semester <span style={{ color: 'red' }}>*</span></label>
              <input style={fieldStyle} type="text" value={semester}
                     onChange={e => setSemester(e.target.value)} placeholder="e.g. S3" />
            </div>
          </div>
          <button
            type="submit"
            disabled={savingProfile}
            style={{ ...primaryBtn, opacity: savingProfile ? 0.65 : 1 }}
          >
            {savingProfile ? 'Saving…' : 'Save Profile'}
          </button>
        </form>
      </section>

      {/* ── MODULE GRADES ──────────────────────────────────────────────────── */}
      <section style={section}>
        <SectionHeader>🎓 Module Grades</SectionHeader>
        <p style={{ fontSize: '0.9rem', color: '#666', marginBottom: '1.25rem', lineHeight: 1.5 }}>
          Enter your grade for each module (0 – 20). A grade{' '}
          <strong>strictly greater than 14</strong> is required to post content
          in that module. Submitting again will update your existing grade.
        </p>

        {loadingGrades ? (
          <p style={{ color: '#888', fontSize: '0.9rem' }}>Loading modules…</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {modules.map(m => {
              const currentGrade = gradeMap.get(m.id);
              const inputVal     = gradeInputs[m.id] ?? '';
              const parsedVal    = parseFloat(inputVal);
              const qualifiesNow = currentGrade !== undefined && currentGrade > 14;
              const isSaving     = savingGrade === m.id;

              return (
                <div
                  key={m.id}
                  style={{
                    display:         'flex',
                    alignItems:      'center',
                    gap:             '1rem',
                    padding:         '0.9rem 1.1rem',
                    borderRadius:    '10px',
                    border:          `1px solid ${qualifiesNow ? '#86efac' : '#e5e7eb'}`,
                    backgroundColor: qualifiesNow ? '#f0fdf4' : '#fafafa',
                    flexWrap:        'wrap',
                  }}
                >
                  {/* Module info */}
                  <div style={{ flex: 1, minWidth: '160px' }}>
                    <div style={{ fontWeight: 600, color: '#111', fontSize: '0.95rem' }}>
                      {m.title}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: '#777', marginTop: '0.15rem' }}>
                      {m.subject}
                    </div>
                  </div>

                  {/* Status badge */}
                  <div style={{ fontSize: '0.8rem', minWidth: '110px', textAlign: 'center' }}>
                    {currentGrade !== undefined ? (
                      <span
                        style={{
                          backgroundColor: qualifiesNow ? '#dcfce7' : '#fef9c3',
                          color:           qualifiesNow ? '#166534' : '#854d0e',
                          padding:         '0.25rem 0.65rem',
                          borderRadius:    '999px',
                          fontWeight:      600,
                        }}
                      >
                        {qualifiesNow ? '✅' : '⚠️'} {currentGrade}/20
                      </span>
                    ) : (
                      <span style={{ color: '#aaa', fontSize: '0.8rem' }}>No grade yet</span>
                    )}
                  </div>

                  {/* Grade input */}
                  <input
                    type="number"
                    min={0}
                    max={20}
                    step={0.25}
                    value={inputVal}
                    onChange={e =>
                      setGradeInputs(prev => ({ ...prev, [m.id]: e.target.value }))
                    }
                    placeholder="0 – 20"
                    style={{
                      width:        '90px',
                      padding:      '0.5rem 0.7rem',
                      borderRadius: '6px',
                      border:       '1px solid #d1d5db',
                      fontSize:     '0.95rem',
                      textAlign:    'center',
                    }}
                    disabled={isSaving}
                  />

                  {/* Save button */}
                  <button
                    onClick={() => handleGradeSubmit(m.id)}
                    disabled={
                      isSaving ||
                      inputVal.trim() === '' ||
                      isNaN(parsedVal) ||
                      parsedVal < 0 ||
                      parsedVal > 20
                    }
                    style={{
                      padding:         '0.5rem 1rem',
                      backgroundColor: '#0066cc',
                      color:           'white',
                      borderRadius:    '6px',
                      border:          'none',
                      fontWeight:      600,
                      fontSize:        '0.85rem',
                      cursor:          'pointer',
                      whiteSpace:      'nowrap',
                      opacity:
                        isSaving || inputVal.trim() === '' || isNaN(parsedVal) ? 0.5 : 1,
                    }}
                  >
                    {isSaving ? '…' : currentGrade !== undefined ? 'Update' : 'Save'}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* ── PASSWORD ───────────────────────────────────────────────────────── */}
      <section>
        <SectionHeader>🔐 Security</SectionHeader>
        <form
          onSubmit={handlePasswordChange}
          style={{
            display:         'flex',
            flexDirection:   'column',
            gap:             '1.25rem',
            backgroundColor: '#fff5f5',
            padding:         '1.5rem',
            borderRadius:    '12px',
            border:          '1px solid #ffebeb',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <label style={{ ...labelStyle, color: '#d73a49' }}>Current Password</label>
            <input
              style={{ ...fieldStyle, borderColor: '#fbc4c4' }}
              type="password"
              value={oldPassword}
              onChange={e => setOldPassword(e.target.value)}
              required
            />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <label style={{ ...labelStyle, color: '#d73a49' }}>New Password (min. 6 chars)</label>
            <input
              style={{ ...fieldStyle, borderColor: '#fbc4c4' }}
              type="password"
              value={newPassword}
              onChange={e => setNewPassword(e.target.value)}
              required
            />
          </div>
          <button
            type="submit"
            disabled={savingPassword}
            style={{
              ...primaryBtn,
              backgroundColor: '#d73a49',
              opacity: savingPassword ? 0.65 : 1,
            }}
          >
            {savingPassword ? 'Updating…' : 'Update Password'}
          </button>
        </form>
      </section>
    </div>
  );
}
