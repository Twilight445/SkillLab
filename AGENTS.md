# Odisha Skill Test Simulator (Odisha ExamLab)

## Main Objective
Build a modular, client-side-first web app that simulates computer practical/skill tests for Odisha competitive exams (OSSC CGLRE, OSSSC Jr. Assistant/PEO/RI, OPSC ASO, Odisha High Court Typist/ASO). Designed for aspirants practicing on low-end Windows PCs or in hostels with patchy internet.

## Non-Negotiable Architecture & Git Rules
1. Strict Modular Isolation: Every feature, calculation engine, dataset, and UI panel lives in its own isolated folder with a clear input/output contract. Never build a monolith.
2. Read Only What You Touch: Before coding, check CONTRACTS.md and PROGRESS.md first. Do NOT scan or re-read unrelated modules.
3. Minimal Surgical Patches Only: If a task requires changing an existing file, edit only the specific lines/functions needed. Never rewrite an entire file to fix one small thing.
4. Client-Side First & Lean: Vanilla HTML/CSS/ES Modules (type="module") or lightweight Vite + React + Tailwind. Use localStorage/IndexedDB for persistence. Avoid unnecessary external CDNs.
5. No Lazy Placeholders: Write complete, working code. No "// TODO", no truncated snippets.
6. Headless Logic Separation: Calculation engines (typing error diffing, Excel formula grading) must stay pure JS with zero DOM dependencies.
7. Git Hygiene: Commit after every completed phase using short, clear commit messages (e.g., "feat(typing): add headless engine and accuracy scorer"). Push to GitHub only when the phase passes its Done Gate. Never commit node_modules, .env, or temporary files.
8. Always Update Memory: At the end of every task, update PROGRESS.md (check off completed items, note changed contracts) and STOP for user confirmation.

## Folder Map
- core/                  -> Shared state store, storage wrapper, event bus
- data/                  -> Exam preset JSON/JS configs (timers, WPM thresholds, backspace rules)
- modules/typing/        -> Typing test engine (headless logic + UI)
- modules/spreadsheet/   -> Lightweight Excel grid + formula/value grader
- modules/word-drill/    -> Formatting task prompts + self-audit rubric
- modules/scorecard/     -> Post-test report, JSON export, Canvas PNG scorecard
- app/                   -> Thin shell/router that mounts modules (no business logic here)
