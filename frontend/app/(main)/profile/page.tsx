'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { usersApi } from '@/lib/api';
import { Post, UserModuleGrade } from '@/types';
import ProfileView from '@/components/ProfileView';

// ─────────────────────────────────────────────────────────────────────────────
// /profile — My Profile
//
// Displays the authenticated user's own profile.
// Data comes from AuthContext (user) + API calls for posts and grades.
// URL stays clean as /profile with no ID.
// ─────────────────────────────────────────────────────────────────────────────

export default function MyProfilePage() {
  const { user } = useAuth();

  const [posts, setPosts] = useState<Post[]>([]);
  const [grades, setGrades] = useState<UserModuleGrade[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    Promise.all([
      usersApi.getUserPosts(user.id),
      usersApi.getMyGrades(),
    ])
      .then(([postsData, gradesData]) => {
        setPosts(postsData);
        setGrades(gradesData);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [user]);

  if (loading || !user) {
    return (
      <div style={{ padding: '4rem', textAlign: 'center', color: '#888', flex: 1 }}>
        <div
          style={{
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            border: '3px solid #e5e7ef',
            borderTopColor: '#4f6ef7',
            animation: 'spin .7s linear infinite',
            margin: '0 auto 1rem',
          }}
        />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        Loading profile…
      </div>
    );
  }

  return <ProfileView profile={user} posts={posts} grades={grades} isOwner={true} />;
}
