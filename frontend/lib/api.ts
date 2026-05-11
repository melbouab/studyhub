// ─────────────────────────────────────────────────────────────────────────────
// StudyHub  ·  API Service  (Fetch wrapper)
// ─────────────────────────────────────────────────────────────────────────────
//
// CHANGES vs the original:
//  1. Added a generic del() helper (DELETE with credentials) so callers don't
//     need to drop down to raw fetch().
//  2. adminApi.deletePost() and adminApi.deleteUser() now use del() for
//     consistency (same behaviour, cleaner code).
//  3. Added messagesApi.getInbox() wired to the new GET /messages/inbox
//     endpoint exposed by the fixed MessageController.
//  4. feedApi.create() removed – CreatePost.tsx already posts directly via
//     FormData/fetch (multipart).  The old feedApi.create() sent JSON to a
//     JSON endpoint that no longer exists, so keeping it was misleading.
//
// Everything else (credentials: 'include', endpoint paths) was already correct.
// ─────────────────────────────────────────────────────────────────────────────

import type {
  Post,
  StudyModule,
  User,
  Comment,
  Notification,
  Message,
  LeaderboardUser,
  UserModuleGrade,
} from '@/types';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080/api';

// ── Generic helpers ───────────────────────────────────────────────────────────

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    cache: 'no-store',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include', // CRITICAL: sends JSESSIONID cookie
  });
  if (!res.ok) throw new Error(`API error ${res.status} on GET ${path}`);
  return res.json() as Promise<T>;
}

async function post<T>(path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type':
        typeof body === 'string' ? 'text/plain' : 'application/json',
    },
    body: body
      ? typeof body === 'string'
        ? body
        : JSON.stringify(body)
      : undefined,
    credentials: 'include', // CRITICAL: sends JSESSIONID cookie
  });
  if (!res.ok) throw new Error(`API error ${res.status} on POST ${path}`);
  const text = await res.text();
  return text ? (JSON.parse(text) as T) : ({} as T);
}

async function put<T>(path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    method: 'PUT',
    headers: {
      'Content-Type':
        typeof body === 'string' ? 'text/plain' : 'application/json',
    },
    body: body
      ? typeof body === 'string'
        ? body
        : JSON.stringify(body)
      : undefined,
    credentials: 'include',
  });
  if (!res.ok) throw new Error(`API error ${res.status} on PUT ${path}`);
  const text = await res.text();
  return text ? (JSON.parse(text) as T) : ({} as T);
}

/** Generic DELETE helper – added so callers don't need raw fetch(). */
async function del(path: string): Promise<void> {
  const res = await fetch(`${BASE_URL}${path}`, {
    method: 'DELETE',
    credentials: 'include',
  });
  if (!res.ok) throw new Error(`API error ${res.status} on DELETE ${path}`);
}

// ── Auth ──────────────────────────────────────────────────────────────────────

export const authApi = {
  login:    (data: unknown) => post<User>('/auth/login', data),
  register: (data: unknown) => post<User>('/auth/register', data),
  logout:   ()              => post<void>('/auth/logout'),
  me:       ()              => get<User>('/auth/me'),
};

// ── Feed / Posts ──────────────────────────────────────────────────────────────
// Note: post creation is handled directly in CreatePost.tsx via FormData/fetch
// (multipart) so there is no feedApi.create() here.

export const feedApi = {
  getFeed: ()               => get<Post[]>('/posts'),
  like:    (postId: number) => post<void>(`/posts/${postId}/like`),
  save:    (postId: number) => post<void>(`/posts/${postId}/save`),
};

// ── Users ─────────────────────────────────────────────────────────────────────

export const usersApi = {
  getLeaderboard: ()                => get<LeaderboardUser[]>('/users/leaderboard'),
  getUser:        (id: number)      => get<User>(`/users/${id}`),
  updateProfile:  (data: unknown)   => put<User>('/users/me', data),
  updatePassword: (data: unknown)   => put<void>('/users/me/password', data),
  updateAvatar:   (formData: FormData) =>
    fetch(`${BASE_URL}/users/me/avatar`, {
      method: 'POST',
      credentials: 'include',
      body: formData,
    }).then((res) => {
      if (!res.ok) throw new Error(`Avatar upload failed: ${res.status}`);
      return res.json();
    }),
  getUserPosts:   (id: number)      => get<Post[]>(`/users/${id}/posts`),
  getSavedPosts:  ()                => get<Post[]>('/users/me/saved'),
  getMyGrades:    ()                => get<UserModuleGrade[]>('/users/me/grades'),
};

// ── Modules ───────────────────────────────────────────────────────────────────

export const modulesApi = {
  getAll:   ()                    => get<StudyModule[]>('/modules'),
  validate:    (moduleId: number)              => post<void>(`/modules/${moduleId}/validate`),
  submitGrade: (moduleId: number, grade: number) => post<UserModuleGrade>(`/modules/${moduleId}/grade`, { grade }),
};

// ── Notifications ─────────────────────────────────────────────────────────────

export const notificationsApi = {
  getNotifications: ()             => get<Notification[]>('/notifications'),
  markAsRead:       (id: number)   => put<Notification>(`/notifications/${id}/read`),
};

// ── Admin ─────────────────────────────────────────────────────────────────────

export const adminApi = {
  getStats: () =>
    get<{ totalUsers: number; totalPosts: number; totalModules: number }>(
      '/admin/stats'
    ),
  deletePost:   (id: number)  => del(`/admin/posts/${id}`),
  deleteUser:   (id: number)  => del(`/admin/users/${id}`),
  createModule: (data: unknown) => post<StudyModule>('/admin/modules', data),
};

// ── Comments ──────────────────────────────────────────────────────────────────

export const commentsApi = {
  create:    (data: unknown)   => post<Comment>('/comments', data),
  getByPost: (postId: number)  => get<Comment[]>(`/posts/${postId}/comments`),
};

// ── Messages ──────────────────────────────────────────────────────────────────

export const messagesApi = {
  sendMessage:     (data: unknown)  => post<Message>('/messages', data),
  getConversation: (userId: number) => get<Message[]>(`/messages/conversation/${userId}`),
  /** Returns all messages received by the current user, newest first. */
  getInbox:        ()               => get<Message[]>('/messages/inbox'),
};
