// ─────────────────────────────────────────────────────────────────────────────
// StudyHub  ·  Shared TypeScript Types
// ─────────────────────────────────────────────────────────────────────────────

export interface User {
  id:        number;
  username:  string;
  firstName: string;
  lastName:  string;
  email:     string;
  avatarUrl: string | null;
  major:     string | null;
  semester:  string | null;
  points:    number;
  role:      'STUDENT' | 'TEACHER' | 'ADMIN';
}

export interface LeaderboardUser {
  id:        number;
  firstName: string;
  lastName:  string;
  avatarUrl: string | null;
  points:    number;
  major:     string | null;
  semester:  string | null;
}

export interface StudyModule {
  id:          number;
  title:       string;
  subject:     string;
}

export interface Post {
  id:            number;
  title:         string;
  body:          string | null;
  fileName:      string | null;
  fileUrl:       string | null;
  fileType:      string | null;
  fileSize:      string | null;
  likesCount:    number;
  createdAt:     string;
  authorName:    string;
  authorAvatar:  string | null;
  moduleTitle:   string | null;
}

export interface Comment {
  id:        number;
  content:   string;
  postId:    number;
  author:    User;
  createdAt: string;
}

export interface Notification {
  id:        number;
  type:      'LIKE' | 'COMMENT' | 'NEW_POST';
  content:   string;
  isRead:    boolean;
  createdAt: string;
}

export interface Message {
  id:        number;
  content:   string;
  isRead:    boolean;
  createdAt: string;
  sender:    User;
  receiver:  User;
}

export interface UserModuleGrade {
  moduleId:    number;
  moduleTitle: string;
  subject:     string;
  grade:       number;
}
