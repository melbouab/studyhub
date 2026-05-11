'use client';

import { useState } from 'react';
import type { Post } from '@/types';
import '@/styles/card.css';

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatDate(iso: string): string {
  if (!iso) return '';
  try {
    const d = new Date(iso);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMin = Math.floor(diffMs / 60000);

    if (diffMin < 1) return 'Just now';
    if (diffMin < 60) return `${diffMin}m ago`;

    const diffHrs = Math.floor(diffMin / 60);
    if (diffHrs < 24) return `${diffHrs}h ago`;

    const diffDays = Math.floor(diffHrs / 24);
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays}d ago`;

    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch {
    return iso;
  }
}

function initials(name: string): string {
  if (!name) return 'A';
  return name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();
}

// ── File attachment block ──────────────────────────────────────────────────────

function Attachment({ fileUrl, fileType, title, fileSize }: {
  fileUrl: string;
  fileType: string;
  title: string;
  fileSize: string;
}) {
  const iconClass = `post-card__file-icon post-card__file-icon--${fileType.toLowerCase()}`;

  const fileIcons: Record<string, JSX.Element> = {
    PDF: (
      <svg className="post-card__file-svg" viewBox="0 0 24 24" fill="none" stroke="#e53e3e" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
        <polyline points="14 2 14 8 20 8"/>
        <line x1="16" y1="13" x2="8" y2="13"/>
        <line x1="16" y1="17" x2="8" y2="17"/>
        <polyline points="10 9 9 9 8 9"/>
      </svg>
    ),
    IMAGE: (
      <svg className="post-card__file-svg" viewBox="0 0 24 24" fill="none" stroke="#4f6ef7" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
        <circle cx="8.5" cy="8.5" r="1.5"/>
        <polyline points="21 15 16 10 5 21"/>
      </svg>
    ),
    LINK: (
      <svg className="post-card__file-svg" viewBox="0 0 24 24" fill="none" stroke="#0e9070" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
        <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
      </svg>
    ),
  };

  return (
    <a href={fileUrl} className="post-card__attachment" target="_blank" rel="noopener noreferrer">
      <div className={iconClass}>
        {fileIcons[fileType] ?? fileIcons.LINK}
        <span className="post-card__file-type-label">{fileType}</span>
      </div>
      <div className="post-card__attachment-info">
        <div className="post-card__attachment-name">{title}</div>
        <div className="post-card__attachment-sub">Click to open · {fileType} document · {fileSize}</div>
      </div>
      <span className="post-card__attachment-arrow">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
          <polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
        </svg>
      </span>
    </a>
  );
}

// ── Post Card ─────────────────────────────────────────────────────────────────

export default function PostCard({ post, onLike, onSave }: { post: Post; onLike?: (id: number) => void; onSave?: (id: number) => void }) {
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);

  function handleLike() {
    setLiked((prev) => !prev);
    if (onLike) onLike(post.id);
  }

  function handleSave() {
    setSaved((prev) => !prev);
    if (onSave) onSave(post.id);
  }

  return (
    <article className="post-card">
      {/* Header */}
      <div className="post-card__header">
        <div className="post-card__author">
          {post.authorAvatar ? (
            <img
              className="post-card__avatar"
              src={post.authorAvatar}
              alt={post.authorName}
            />
          ) : (
            <div className="post-card__avatar-placeholder">
              {initials(post.authorName)}
            </div>
          )}
          <div className="post-card__author-info">
            <div className="post-card__author-name">{post.authorName}</div>
            <div className="post-card__author-meta">
              <span>{formatDate(post.createdAt)}</span>
            </div>
          </div>
        </div>

        {/* More menu placeholder */}
        <button className="post-card__action" title="More options">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>
          </svg>
        </button>
      </div>

      {/* Module tag */}
      {post.moduleTitle && (
        <div className="post-card__module">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/>
            <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
          </svg>
            {post.moduleTitle}
        </div>
      )}

      {/* Body */}
      <div className="post-card__body">
        <h2 className="post-card__title">{post.title}</h2>
        {post.body && (
          <p className="post-card__description">{post.body}</p>
        )}
      </div>

      {/* Attachment */}
      {post.fileUrl && post.fileType && (
        <Attachment 
          fileUrl={post.fileUrl} 
          fileType={post.fileType} 
          title={post.fileName || post.title} 
          fileSize={post.fileSize || 'Unknown size'} 
        />
      )}

      {/* Footer actions */}
      <div className="post-card__footer">
        <button
          className={`post-card__action post-card__action--like${liked ? ' liked' : ''}`}
          onClick={handleLike}
          title={liked ? 'Unlike' : 'Like'}
        >
          <svg viewBox="0 0 24 24" fill={liked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
          </svg>
          <span className="post-card__action-count">{post.likesCount + (liked ? 1 : 0)}</span>
        </button>

        <span className="post-card__spacer" />

        <button 
          className={`post-card__action post-card__action--bookmark${saved ? ' saved' : ''}`} 
          title={saved ? "Unsave" : "Save"}
          onClick={handleSave}
        >
          <svg viewBox="0 0 24 24" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
          </svg>
        </button>
      </div>
    </article>
  );
}
