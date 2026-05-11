'use client';

import { useEffect, useState } from 'react';
import { usersApi } from '@/lib/api';
import { Post } from '@/types';
import PostCard from '@/components/PostCard';
import { Bookmark } from 'lucide-react';

export default function SavedPostsPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    usersApi.getSavedPosts()
      .then(setPosts)
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>
        Loading saved posts...
      </div>
    );
  }

  return (
    <div style={{ padding: '1rem', maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
        <Bookmark size={28} color="#0066cc" />
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.2rem', letterSpacing: '-0.02em' }}>Saved Posts</h1>
          <p style={{ color: '#64748b', fontSize: '0.95rem', margin: 0 }}>Your personal collection of bookmarked resources.</p>
        </div>
      </div>

      {posts.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem 2rem', backgroundColor: '#fff', borderRadius: '16px', border: '1px dashed #cbd5e1' }}>
          <Bookmark size={48} color="#cbd5e1" style={{ margin: '0 auto 1rem' }} />
          <h3 style={{ fontSize: '1.2rem', fontWeight: 600, color: '#334155', marginBottom: '0.5rem' }}>No saved posts</h3>
          <p style={{ color: '#64748b' }}>When you bookmark a post, it will appear here for easy access.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}
