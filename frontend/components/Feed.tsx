'use client';

import { useEffect, useState } from 'react';
import type { Post } from '@/types';
import { feedApi } from '@/lib/api';
import CreatePost from './CreatePost';
import '@/styles/feed.css';
import '@/styles/card.css';

import PostCard from './PostCard';

// ── Skeleton ──────────────────────────────────────────────────────────────────

function FeedSkeleton() {
  return (
    <div className="feed__skeleton">
      {[1, 2, 3].map((i) => (
        <div key={i} className="skeleton-card" style={{ padding: '2rem', backgroundColor: 'white', borderRadius: '12px', marginBottom: '1rem' }}>
          <div style={{ height: '20px', backgroundColor: '#eee', width: '50%', marginBottom: '1rem', borderRadius: '4px' }} />
          <div style={{ height: '15px', backgroundColor: '#eee', width: '100%', marginBottom: '0.5rem', borderRadius: '4px' }} />
          <div style={{ height: '15px', backgroundColor: '#eee', width: '80%', borderRadius: '4px' }} />
        </div>
      ))}
    </div>
  );
}

// ── Feed ──────────────────────────────────────────────────────────────────────

export default function Feed() {
  const [posts, setPosts]   = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState<string | null>(null);

  const fetchPosts = () => {
    feedApi
      .getFeed()
      .then(setPosts)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  function handleLike(id: number) {
    feedApi.like(id).then(() => {
      setPosts(prev => prev.map(p => p.id === id ? { ...p, likesCount: p.likesCount + 1 } : p));
    }).catch(console.error);
  }

  function handleSave(id: number) {
    feedApi.save(id).catch(console.error);
  }

  return (
    <section className="feed">
      {/* Header */}
      <div className="feed__header">
        <h1 className="feed__title">Study Feed</h1>
      </div>

      {/* Compose bar */}
      <CreatePost onPostCreated={fetchPosts} />

      {/* Content */}
      {loading && <FeedSkeleton />}

      {error && (
        <div className="feed__error" style={{ padding: '1rem', color: 'red' }}>
          ⚠️ Could not load posts.<br />
          <small>{error}</small>
        </div>
      )}

      {!loading && !error && posts.length === 0 && (
        <div className="feed__empty" style={{ textAlign: 'center', padding: '3rem' }}>
          <div className="feed__empty-icon" style={{ fontSize: '3rem' }}>📭</div>
          <h3>Nothing here yet</h3>
          <p>Be the first to share a resource!</p>
        </div>
      )}

      {!loading && !error && posts.map((post) => (
        <PostCard key={post.id} post={post} onLike={handleLike} onSave={handleSave} />
      ))}
    </section>
  );
}
