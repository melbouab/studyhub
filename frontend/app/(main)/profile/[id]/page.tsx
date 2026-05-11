'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { usersApi } from '@/lib/api';
import { User, Post, UserModuleGrade } from '@/types';
import ProfileView from '@/components/ProfileView';

// ─────────────────────────────────────────────────────────────────────────────
// /profile/[id] — Other user's profile
//
// If the ID matches the current user, redirect to /profile for a clean URL.
// Otherwise fetch and display the target user's profile.
// ─────────────────────────────────────────────────────────────────────────────

export default function UserProfilePage() {
  const params = useParams();
  const router = useRouter();
  const id = Number(params.id);
  const { user: currentUser } = useAuth();

  const [profile, setProfile] = useState<User | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [grades, setGrades] = useState<UserModuleGrade[]>([]);
  const [loading, setLoading] = useState(true);

  // Redirect to /profile if viewing own profile
  useEffect(() => {
    if (currentUser && currentUser.id === id) {
      router.replace('/profile');
    }
  }, [currentUser, id, router]);

  useEffect(() => {
    if (!id) return;
    // Don't fetch if we're about to redirect
    if (currentUser && currentUser.id === id) return;

    usersApi.getUser(id)
      .then((userData) => {
        setProfile(userData);
        return usersApi.getUserPosts(id);
      })
      .then(setPosts)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id, currentUser]);

  // If it's the current user, show loading while redirect happens
  if (currentUser && currentUser.id === id) {
    return (
      <div style={{ padding: '4rem', textAlign: 'center', color: '#888', flex: 1 }}>
        Redirecting…
      </div>
    );
  }

  if (loading) {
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

  if (!profile) {
    return (
      <div style={{ padding: '4rem', textAlign: 'center', color: '#888', flex: 1, fontSize: '1.1rem' }}>
        User not found.
      </div>
    );
  }

  return <ProfileView profile={profile} posts={posts} grades={grades} isOwner={false} />;
}
