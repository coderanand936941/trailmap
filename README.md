# TrailMap — Casual, Interactive Developer Roadmaps, Courses & Admin Studio

**TrailMap** is an open-source, full-featured developer learning platform built with React, Vite, Tailwind CSS, and Firebase (Authentication + Cloud Firestore), redesigned with a casual, high-energy feel—plus competitive built-in study tools and a complete Admin & Video Script Studio.

## Public Live Links
- **Main Website:** https://coderanand936941.github.io/trailmap/
- **Admin Command Center & Video Script Studio:** https://coderanand936941.github.io/trailmap/admin/
- **GitHub Repository:** https://github.com/coderanand936941/trailmap

## Key Features
- **Firebase Auth & Cloud Sync (`/login`, `/signup`, `/dashboard`, `/account`)**:
  - Email/Password and Google Sign-In backed by Firebase Authentication.
  - Cloud Firestore persistence for topic progress, custom study notes, XP/streaks, Pomodoro sessions, quiz high scores, personal custom roadmaps, and public `/u/:handle` Skill Profiles.
- **Interactive SVG Roadmaps (`/r/:slug` & `/roadmaps`)**: Click nodes to open the slide-over topic drawer with curated official documentation links, right-click for instant status changes (`Learning`, `Done`, `Skip`), toggle Beginner Friendly focus mode, Personalize level/goal, and export diagrams as `.svg`.
- **Courses, Videos, Best Practices, Projects, Guides & Timed Quizzes**:
  - `/packs` & `/courses/:slug/:chapter/:lesson`: Structured chapter-by-chapter interactive lesson player.
  - `/videos` & `/videos/:slug`: Walkthrough deck organized to mirror `public/videos/` folders (with zero pre-downloaded video files) plus CMS-published video embeds.
  - `/best-practices`, `/projects`, `/guides`, `/questions`: Engineering checklists, hands-on project briefs, deep-dive guides, and timed mock interview quiz arena.
- **Competitive Upgrades**:
  - **Side-by-Side Roadmap Comparator** (`/compare`)
  - **XP, Daily Streak, Study Pomodoro Timer, Progress Card Exporter & Skill Readiness Radar** (`/account` & `/profile`)
  - **Zero AI Tutor Bloat**
- **Admin Studio (`/admin/`)**:
  - **Video Studio & Script Hub**: Organized empty folder hierarchy under `public/videos/` (`.gitkeep` only). Every video slot includes a title, concept brief, and a complete **7–8 minute timestamped teleprompter script** plus Fullscreen Teleprompter Mode.
  - **Roadmap, Guide, Project, Quiz & Extra Pages CMS**: Add, edit, or delete roadmaps, nodes, and unlimited extra custom pages (`/page/:slug`).
  - **Live Publishing**: Publish catalog updates live to Cloud Firestore or commit directly to GitHub `public/data/cms-seed.json`.

## Local Development & Firebase Setup
```bash
npm install
# Optional: copy .env.example to .env.local to override VITE_FIREBASE_* config
npm run dev
```
Deploy Firestore security rules and Auth config:
```bash
npx -y firebase-tools@latest deploy --only firestore,auth --project anand-59a5f
```
