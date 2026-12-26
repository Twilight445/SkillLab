# Odisha Skill Test Simulator (Odisha ExamLab)

## Main Objective
Build a modular, client-side-first web app that simulates computer practical/skill tests for Odisha competitive exams (OSSC CGLRE, OSSSC Jr. Assistant/PEO/RI, OPSC ASO, Odisha High Court Typist/ASO). Designed for aspirants practicing on low-end Windows PCs or in hostels with patchy internet.

## Tech Stack (Locked)
- Build Tool: Vite
- UI Framework: React 19 (functional components + hooks)
- Styling: Tailwind CSS v4 (via @tailwindcss/vite)
- State Management: Zustand (with persist middleware -> localStorage)
- Offline Support: vite-plugin-pwa (added in Phase 8)
- Export Tools: Native HTML5 Canvas (PNG Scorecard) + Blob JSON download
- Hosting Target: Cloudflare Pages / Vercel / GitHub Pages (zero backend for MVP)

## Non-Negotiable Architecture & Git Rules
1. Strict Modular Isolation: Every feature, calculation engine, dataset, and UI panel lives in its own isolated folder under src/ with a clear input/output contract. Never build a monolith.
2. Read Only What You Touch: Before coding, check CONTRACTS.md and PROGRESS.md first. Do NOT scan or re-read unrelated modules.
3. Minimal Surgical Patches Only: If a task requires changing an existing file, edit only the specific lines/functions needed. Never rewrite an entire file to fix one small thing.
4. No Lazy Placeholders: Write complete, working code. No "// TODO", no truncated snippets.
5. Headless Logic Separation: Calculation engines (typing error diffing, Excel formula grading) must stay pure JS/TS files with ZERO React or DOM imports.
6. Git Hygiene: Commit after every completed phase using clear messages (e.g., "feat(typing): add headless engine and accuracy scorer"). Push to GitHub only when the phase passes its Done Gate. Never commit node_modules, dist, .env, or temp files.
7. Always Update Memory: At the end of every task, update PROGRESS.md (check off completed items, note changed contracts) and STOP for user confirmation.

## Folder Map
- src/core/                -> Zustand store, storage helpers, shared types
- src/data/                -> Exam preset configs (timers, WPM thresholds, backspace rules)
- src/modules/typing/      -> Typing test engine (engine.js headless + TypingView.jsx)
- src/modules/spreadsheet/ -> Lightweight Excel grid (grader.js headless + SpreadsheetView.jsx)
- src/modules/word-drill/  -> Formatting task prompts + self-audit rubric
- src/modules/scorecard/   -> Post-test report, JSON export, Canvas PNG scorecard
- src/app/                 -> Thin App.jsx shell/router that mounts modules (no business logic)
