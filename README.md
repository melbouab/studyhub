# StudyHub 📚

A full-stack collaborative academic platform built with **Spring Boot 3** (backend) and **Next.js 14** (frontend).

---

## Architecture

```
StudyHub/
├── backend/    ← Spring Boot 3 · Java 17 · Spring Data JPA · SQLite
└── frontend/   ← Next.js 14 · TypeScript · Pure CSS
```

---

## Quick Start

### Prerequisites

| Tool | Version |
|------|---------|
| Java | 17+     |
| Maven | 3.9+   |
| Node.js | 18+  |
| npm  | 9+      |

---

### 1 · Backend

```bash
cd backend

# Build and run
./mvnw spring-boot:run
# (Windows: mvnw.cmd spring-boot:run)
```

The first run will:
- Auto-create `studyhub.db` in the **project root** (next to `backend/`)
- Execute `schema.sql` to create tables
- Execute `data.sql` to insert seed data

API base: **http://localhost:8080/api**

#### Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | /api/feed | All posts (newest first) |
| GET | /api/feed/{id} | Single post |
| GET | /api/feed?authorId=1 | Posts by author |
| GET | /api/feed?moduleId=1 | Posts in a module |
| POST | /api/feed/{id}/like | Increment likes |
| GET | /api/modules | All modules |
| GET | /api/modules/validated | Validated modules only |
| GET | /api/modules/{id} | Single module |
| GET | /api/users | All users |
| GET | /api/users/top-contributors | Ordered by post count |

---

### 2 · Frontend

```bash
cd frontend
npm install
npm run dev
```

App runs at **http://localhost:3000**

The Next.js `next.config.js` rewrites `/api/backend/*` → `http://localhost:8080/api/*`  
so you can call the backend from server components without CORS issues too.

---

## Project Structure

### Backend (`/backend/src/main/java/com/studyhub/`)

```
StudyHubApplication.java   ← entry point
WebConfig.java             ← CORS config (allows localhost:3000)
entities/
  User.java
  Post.java
  Module.java
repositories/
  UserRepository.java
  PostRepository.java
  ModuleRepository.java
services/
  PostService.java         ← DTOs + business logic
  ModuleService.java
controllers/
  FeedController.java      ← /api/feed
  UserController.java      ← /api/users + /api/modules
```

### Frontend (`/frontend/`)

```
app/
  layout.tsx               ← app shell (Sidebar + Navbar + main)
  page.tsx                 ← home (Feed + RightPanel)
  globals.css              ← CSS variables, reset, typography
components/
  Sidebar.tsx              ← left navigation
  Navbar.tsx               ← top bar (search + actions)
  Feed.tsx                 ← post feed + PostCard
  RightPanel.tsx           ← validated modules + top contributors
styles/
  sidebar.css
  navbar.css
  feed.css
  card.css
  rightpanel.css
lib/
  api.ts                   ← typed Fetch API service
types/
  index.ts                 ← TypeScript interfaces
```

---

## Database

SQLite database file: `studyhub.db` (auto-created at project root on first run).

**Tables:** `users` · `modules` · `posts`

Seed data: 5 users, 5 modules, 5 posts — all inserted via `data.sql` using `INSERT OR IGNORE` (safe to re-run).

---

## Extending

- **Add a new entity:** create entity → repository → service → controller
- **Add a new page:** create `app/my-page/page.tsx` and a matching CSS file in `styles/`
- **Auth:** drop in Spring Security + JWT on the backend; add an auth provider on the frontend
