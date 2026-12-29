# TrailMap — Casual, Interactive Developer Roadmaps & Admin Studio

**TrailMap** is an open-source, interactive developer learning platform inspired by `roadmap.sh`, redesigned with a casual, high-energy feel—plus competitive built-in tools and a complete Admin Studio.

## Public Live Links
- **Main Website:** https://coderanand936941.github.io/trailmap/
- **Admin Command Center & Video Script Studio:** https://coderanand936941.github.io/trailmap/admin/
- **GitHub Repository:** https://github.com/coderanand936941/trailmap

## Key Features
- **Interactive SVG Roadmaps** (`/r/:slug` & `/roadmaps`): Click nodes to open the slide-over topic drawer, right-click for instant status changes (`Learning`, `Done`, `Skip`), toggle Beginner Friendly focus mode, and export diagrams as `.svg`.
- **Best Practices, Projects, Guides & Timed Quizzes**:
  - `/best-practices`: Visual checkable engineering checklists (API Security, Frontend/Backend Performance, Code Review, AWS, Git).
  - `/projects`: Hands-on builds with requirement checkboxes and personal GitHub solution tracking.
  - `/guides`: Jargon-free engineering guides with copyable code snippets.
  - `/questions`: Study Q&A Mode + Timed Mock Interview Quiz Arena.
- **Competitive Upgrades**:
  - **Side-by-Side Roadmap Comparator** (`/compare`)
  - **XP, Daily Streak, Study Pomodoro Timer & Skill Readiness Radar** (`/profile`)
  - **Shareable Progress Passport PNG Exporter**
  - **Zero AI Tutor Bloat**
- **Admin Studio (`/admin/`)**:
  - **Video Studio & Script Hub**: Organized folder hierarchy under `public/videos/` (no pre-downloaded videos). Every video slot includes a title, concept brief, and a complete **7–8 minute timestamped teleprompter script** plus Fullscreen Teleprompter Mode.
  - **Roadmap, Guide, Project, Quiz & Extra Pages CMS**: Add, edit, or delete roadmaps, nodes, and unlimited extra custom pages (`/page/:slug`).
  - **GitHub Auto-Publish**: Commit CMS updates straight to `public/data/cms-seed.json` to trigger automatic GitHub Pages deployment.

## Local Development
```bash
npm install
npm run dev
```
