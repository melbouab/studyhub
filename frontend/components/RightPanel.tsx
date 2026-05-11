'use client';

import { useEffect, useState } from 'react';
import type { LeaderboardUser } from '@/types';
import { usersApi } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import '@/styles/rightpanel.css';

// ── Helpers ───────────────────────────────────────────────────────────────────

function initials(name: string) {
  if (!name) return 'U';
  return name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();
}

function rankClass(i: number) {
  if (i === 0) return 'rp-contributor__rank--gold';
  if (i === 1) return 'rp-contributor__rank--silver';
  if (i === 2) return 'rp-contributor__rank--bronze';
  return '';
}

function rankEmoji(i: number) {
  if (i === 0) return '🥇';
  if (i === 1) return '🥈';
  if (i === 2) return '🥉';
  return null;
}

// ── Right Panel ───────────────────────────────────────────────────────────────

export default function RightPanel() {
  const { user } = useAuth();
  const [contributors, setContributors]   = useState<LeaderboardUser[]>([]);
  const [loadingUsers, setLoadingUsers]   = useState(true);

  useEffect(() => {
    usersApi.getLeaderboard()
      .then(setContributors)
      .finally(() => setLoadingUsers(false));
  }, []);

  return (
    <aside className="right-panel">

      {/* ── Top Contributors ── */}
      <div className="rp-widget">
        <div className="rp-widget__header">
          <div className="rp-widget__title">
            <div className="rp-widget__title-icon rp-widget__title-icon--blue">
              <svg viewBox="0 0 24 24" fill="none" stroke="var(--clr-primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
              </svg>
            </div>
            Top Contributors
          </div>
        </div>
        <div className="rp-widget__divider" />

        {loadingUsers ? (
          <div style={{ padding: '16px', fontSize: '.82rem', color: 'var(--clr-text-muted)' }}>
            Loading contributors…
          </div>
        ) : (
          <ul className="rp-contributors">
            {contributors.map((c, i) => {
              const isYou = user?.id === c.id;
              const emoji = rankEmoji(i);

              return (
                <li
                  key={c.id}
                  className={`rp-contributor-item${isYou ? ' rp-contributor-item--you' : ''}`}
                >
                  <span className={`rp-contributor__rank ${rankClass(i)}`}>
                    {emoji || i + 1}
                  </span>
                  {c.avatarUrl ? (
                    <img
                      className="rp-contributor__avatar"
                      src={c.avatarUrl}
                      alt={`${c.firstName} ${c.lastName}`}
                    />
                  ) : (
                    <div className="rp-contributor__avatar-placeholder">
                      {initials(`${c.firstName} ${c.lastName}`)}
                    </div>
                  )}
                  <div className="rp-contributor__info">
                    <div className="rp-contributor__name" style={{ fontWeight: isYou ? 700 : undefined }}>
                      {c.firstName} {c.lastName} {isYou ? '(You)' : ''}
                    </div>
                    <div className="rp-contributor__role">{c.points} pts</div>
                  </div>
                </li>
              );
            })}
            {contributors.length === 0 && (
              <li style={{ padding: '12px 16px', fontSize: '.82rem', color: 'var(--clr-text-muted)' }}>
                No contributors yet.
              </li>
            )}
          </ul>
        )}
      </div>
    </aside>
  );
}
