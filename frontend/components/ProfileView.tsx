'use client';

import { User, Post, UserModuleGrade } from '@/types';

// ─────────────────────────────────────────────────────────────────────────────
// ProfileView — shared presentational component
//
// Used by both:
//   /profile        → current user's own profile
//   /profile/[id]   → another user's profile
//
// Props:
//   profile   — the User object to display
//   posts     — the user's posts
//   grades    — the user's grades (only populated for the owner)
//   isOwner   — whether the viewer is the profile owner
// ─────────────────────────────────────────────────────────────────────────────

interface ProfileViewProps {
  profile: User;
  posts: Post[];
  grades: UserModuleGrade[];
  isOwner: boolean;
}

const formatDate = (ts: string) => {
  try {
    const d = new Date(ts);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch {
    return ts;
  }
};

export default function ProfileView({ profile, posts, grades, isOwner }: ProfileViewProps) {
  const validatedModules = grades.filter((g) => g.grade > 14);

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '2rem', flex: 1 }}>
      {/* ── Header card ──────────────────────────────────────────── */}
      <div
        style={{
          backgroundColor: 'white',
          borderRadius: '16px',
          padding: '2.5rem',
          display: 'flex',
          gap: '2.5rem',
          alignItems: 'center',
          boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
          marginBottom: '2rem',
          border: '1px solid #e5e7ef',
        }}
      >
        {profile.avatarUrl ? (
          <img
            src={profile.avatarUrl}
            alt={profile.firstName}
            style={{
              width: '120px',
              height: '120px',
              borderRadius: '50%',
              objectFit: 'cover',
              border: '4px solid #fff',
              boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
            }}
          />
        ) : (
          <div
            style={{
              width: '120px',
              height: '120px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #4f6ef7, #6366f1)',
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '2.8rem',
              fontWeight: 'bold',
              border: '4px solid #fff',
              boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
            }}
          >
            {profile.firstName[0]}
            {profile.lastName[0]}
          </div>
        )}
        <div>
          <h1
            style={{
              margin: 0,
              fontSize: '2rem',
              color: '#1a1d2e',
              fontWeight: 800,
              letterSpacing: '-0.5px',
            }}
          >
            {profile.firstName} {profile.lastName}
          </h1>
          <p style={{ margin: '0.2rem 0 0', fontSize: '0.92rem', color: '#6b7280' }}>
            @{profile.username}
          </p>
          {(profile.major || profile.semester) && (
            <p style={{ margin: '0.4rem 0 0', color: '#4b5563', fontSize: '1rem', fontWeight: 500 }}>
              {profile.major}
              {profile.major && profile.semester ? ' • ' : ''}
              {profile.semester && `Semester ${profile.semester}`}
            </p>
          )}
          <div style={{ marginTop: '1.2rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <span
              style={{
                padding: '0.4rem 1rem',
                borderRadius: '99px',
                fontSize: '0.85rem',
                fontWeight: 600,
                backgroundColor: '#eff6ff',
                color: '#3b82f6',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
              }}
            >
              🌟 {profile.points} Points
            </span>
            <span
              style={{
                padding: '0.4rem 1rem',
                borderRadius: '99px',
                fontSize: '0.85rem',
                fontWeight: 600,
                backgroundColor:
                  profile.role === 'TEACHER'
                    ? '#fef3c7'
                    : profile.role === 'ADMIN'
                      ? '#fce7f3'
                      : '#ecfdf5',
                color:
                  profile.role === 'TEACHER'
                    ? '#b45309'
                    : profile.role === 'ADMIN'
                      ? '#be185d'
                      : '#047857',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
              }}
            >
              🎓 {profile.role}
            </span>
            <span
              style={{
                padding: '0.4rem 1rem',
                borderRadius: '99px',
                fontSize: '0.85rem',
                fontWeight: 600,
                backgroundColor: '#f3f4f6',
                color: '#6b7280',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
              }}
            >
              📝 {posts.length} Posts
            </span>
          </div>
        </div>
      </div>

      {/* ── Content grid ─────────────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem', alignItems: 'start' }}>
        {/* Posts column */}
        <div>
          <h2 style={{ marginBottom: '1rem', color: '#1a1d2e', fontSize: '1.3rem', fontWeight: 700 }}>
            Posts by {profile.firstName}
          </h2>
          {posts.length === 0 ? (
            <div
              style={{
                padding: '2.5rem',
                backgroundColor: 'white',
                borderRadius: '14px',
                textAlign: 'center',
                color: '#9ca3af',
                border: '1px solid #e5e7ef',
              }}
            >
              <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📭</div>
              No posts yet.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {posts.map((p) => (
                <div
                  key={p.id}
                  style={{
                    backgroundColor: 'white',
                    padding: '1.5rem',
                    borderRadius: '14px',
                    border: '1px solid #e5e7ef',
                    transition: 'box-shadow 0.2s, transform 0.2s',
                    cursor: 'default',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.08)';
                    e.currentTarget.style.transform = 'translateY(-1px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.boxShadow = 'none';
                    e.currentTarget.style.transform = 'translateY(0)';
                  }}
                >
                  <h3 style={{ margin: '0 0 0.5rem', fontSize: '1.15rem', color: '#1a1d2e', fontWeight: 600 }}>
                    {p.title}
                  </h3>
                  {p.moduleTitle && (
                    <span
                      style={{
                        display: 'inline-block',
                        backgroundColor: '#eff6ff',
                        padding: '0.25rem 0.6rem',
                        borderRadius: '6px',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        color: '#3b82f6',
                        marginBottom: '0.5rem',
                      }}
                    >
                      {p.moduleTitle}
                    </span>
                  )}
                  {p.body && (
                    <p style={{ color: '#4b5563', marginTop: '0.5rem', lineHeight: 1.6, fontSize: '0.95rem' }}>
                      {p.body}
                    </p>
                  )}
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginTop: '1rem',
                      paddingTop: '0.75rem',
                      borderTop: '1px solid #f3f4f6',
                    }}
                  >
                    <span style={{ color: '#9ca3af', fontSize: '0.82rem' }}>{formatDate(p.createdAt)}</span>
                    <span
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                        color: '#6b7280',
                        fontSize: '0.85rem',
                        fontWeight: 500,
                      }}
                    >
                      ❤️ {p.likesCount}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Validated Modules column */}
        <div>
          <h2 style={{ marginBottom: '1rem', color: '#1a1d2e', fontSize: '1.3rem', fontWeight: 700 }}>
            Validated Modules
          </h2>
          {!isOwner ? (
            <div
              style={{
                padding: '2rem',
                backgroundColor: 'white',
                borderRadius: '14px',
                border: '1px solid #e5e7ef',
                textAlign: 'center',
                color: '#9ca3af',
                fontSize: '0.9rem',
              }}
            >
              Grades are private to each user.
            </div>
          ) : validatedModules.length === 0 ? (
            <div
              style={{
                padding: '2rem',
                backgroundColor: 'white',
                borderRadius: '14px',
                border: '1px solid #e5e7ef',
                textAlign: 'center',
                color: '#9ca3af',
              }}
            >
              <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📚</div>
              <p style={{ margin: 0, fontSize: '0.9rem' }}>No validated modules yet.</p>
              <p style={{ margin: '0.3rem 0 0', fontSize: '0.82rem' }}>
                Submit grades &gt; 14 to validate modules.
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {validatedModules.map((g) => (
                <div
                  key={g.moduleId}
                  style={{
                    backgroundColor: 'white',
                    padding: '1rem 1.2rem',
                    borderRadius: '12px',
                    border: '1px solid #e5e7ef',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    transition: 'box-shadow 0.15s',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.06)')}
                  onMouseLeave={(e) => (e.currentTarget.style.boxShadow = 'none')}
                >
                  <div>
                    <div style={{ fontWeight: 600, color: '#1a1d2e', fontSize: '0.92rem' }}>{g.moduleTitle}</div>
                    <div style={{ fontSize: '0.78rem', color: '#9ca3af', marginTop: '2px' }}>{g.subject}</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <span
                      style={{
                        fontWeight: 700,
                        fontSize: '1.05rem',
                        color: g.grade >= 16 ? '#059669' : '#d97706',
                      }}
                    >
                      {g.grade}
                    </span>
                    <span style={{ fontSize: '0.72rem', color: '#9ca3af' }}>/20</span>
                    <span style={{ marginLeft: '0.3rem', fontSize: '0.82rem' }}>✅</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
