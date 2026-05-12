<div align="center">
  <h1>📚 StudyHub</h1>
  <p><b>A high-performance collaborative platform for students to share academic resources, notes, and discussions.</b></p>

[![Next.js](https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![Spring Boot](https://img.shields.io/badge/Spring_Boot-3-6DB33F?style=for-the-badge&logo=spring-boot&logoColor=white)](https://spring.io/projects/spring-boot)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![SQLite](https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=white)](https://sqlite.org/)

</div>

<br />

StudyHub is designed to be the ultimate academic repository. Built with a robust full-stack architecture, it enforces strict quality control through academic validation logic, ensuring that shared resources are credible and highly relevant to the curriculum.

---

## ✨ Key Features

### 🛡️ The Grade-Gate System

A unique architectural security constraint. StudyHub actively blocks spam and low-quality posts by enforcing a strict academic rule: **Users can only share resources in modules they have validated with a grade strictly greater than 14/20.** Attempting to bypass this on the backend triggers a strict `403 Forbidden` response.

### 📁 Dynamic Library

A dedicated, visually distinct gallery specifically for file-based resources. Easily filter and download PDFs, cheat sheets, and images without scrolling through standard discussion posts.

### 🔔 Smart Notifications

Stay updated with real-time unread tracking. The dynamic bell icon alerts you immediately when someone comments on or likes your resources.

### 🏆 Gamified Leaderboard

A built-in points-based ranking system designed to incentivize academic collaboration and highlight the most active and helpful contributors in the student body.

### 👤 Unified Profiles

A seamless, dynamic profile system. View a student's fully validated modules alongside their historical posts, ensuring credibility at a glance.

---

## 🛠️ Tech Stack

**Frontend Architecture:**

- **Framework:** Next.js 14 (App Router)
- **Styling:** Tailwind CSS (Modern SaaS aesthetics, rounded-2xl tokens, dynamic shadows)
- **Icons:** Lucide React
- **Data Fetching:** Native Fetch API with aggressive caching control

**Backend Architecture:**

- **Framework:** Spring Boot 3
- **Security:** Spring Security (Stateless CORS/CSRF protections)
- **ORM/Data:** JPA / Hibernate / Lombok (Defensive null-safe entity mapping)
- **Database:** SQLite (Lightweight, portable, idempotent initialization)

---

## 🚀 Installation & Setup

Follow these steps to get StudyHub running locally on your machine.

### 1. Clone the Repository

```bash
git clone https://github.com/melbouab/studyhub.git
cd studyhub
```

### 2. Backend Setup

Ensure you have JDK 17+ installed. The database is initialized automatically via an idempotent `data.sql` script.

```bash
cd backend
# Make the Maven wrapper executable
chmod +x mvnw
# Boot the backend server (runs on http://localhost:8080)
./mvnw spring-boot:run
```

### 3. Frontend Setup

Ensure you have Node.js 18+ installed.

```bash
cd frontend
# Install dependencies
npm install
# Start the development server (runs on http://localhost:3000)
npm run dev
```

---

## ⚠️ Troubleshooting (The Nuclear Reset)

During development, if you encounter `MODULE_NOT_FOUND` errors on the Next.js frontend, or if you modify the JPA Entities and the SQLite schema falls out of sync, execute a **Nuclear Reset**:

```bash
# 1. Wipe the Backend Database to force a clean schema recreation
cd backend && rm -f studyhub.db && ./mvnw spring-boot:run

# 2. Wipe the Frontend Cache
cd ../frontend && rm -rf .next && npm run dev
```

---

<div align="center">
  <i>Built with strict validation logic and professional architecture for modern academic collaboration.</i>
</div>
