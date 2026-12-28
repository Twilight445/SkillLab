# Build Progress Tracker

## Current Phase
- Active: Offline MVP verified. Spreadsheet work paused after 4D.
- Last Completed: Phase 8 — QA, edge cases and offline PWA
- Next Action: Await user direction. Keep spreadsheet phases 4E–4J deferred.

## Phase Checklist
- [x] Phase 0: GitHub Repository Setup (git init, .gitignore, README.md, remote origin, first push)
- [x] Phase 1: Vite + React 19 + Tailwind CSS v4 + Zustand Scaffold & Folder Skeletons
- [x] Phase 2: src/core/ (useExamStore.js) & src/data/ (presets.js, sample tasks)
- [x] Phase 3: src/modules/typing/ (Headless engine.js + verification + TypingView.jsx)
- [ ] Phase 4: src/modules/spreadsheet/ (Headless grader.js + SpreadsheetView.jsx)
  - [x] 4A: Virtualized grid, editing, keyboard navigation, sheets and undo/redo
  - [x] 4B: Formula parser, functions and recalculation
  - [x] 4C MVP: Core formatting, merge, formula fill, copy/paste and row/column insertion and deletion
  - [x] 4D MVP: Tabbed ribbon, sorting, filter preview, validation, conditional formatting and duplicate removal
  - [ ] 4E: Charts, pivots, printing and page layout
  - [ ] 4F: XLSX/CSV, persistence and recovery
  - [ ] 4G: Timed exam shell, palette and bilingual controls
  - [ ] 4H: Grading, partial marks and equivalent formulas
  - [ ] 4I: 120 drills and 12 original mock papers
  - [ ] 4J: Results, review, performance and integration
- [x] Phase 5 MVP: src/modules/word-drill/ (WordDrillView.jsx + self-audit rubric)
- [x] Phase 5B MVP: Presentation editor, slide show and self-assessment
- [x] Phase 6: src/modules/scorecard/ (ScorecardView.jsx + JSON export + Canvas PNG)
- [x] Phase 7: src/app/ Thin App Shell & Module Integration
- [x] Phase 8: QA, Edge Cases & Offline/PWA Check (vite-plugin-pwa)

## Change Log
- Phase 4C: Delivered the MVP only. Documented range and worksheet operations. Production build and 117 Node tests passed. Advanced clipboard tools, automatic series, resizing, freeze panes and later milestones remain deferred.
- Phase 4B: Added the headless engine, 86 registered functions, cached worker recalculation, cross-sheet references and formula editing tools. Documented the engine and worker contracts. All 112 Node tests and the production build passed. Chromium verified range entry, AutoSum, F4, formula display, error recovery, sheet renaming, the 10,000-cell worker case, workbook navigation, warm-ups and timed typing.
- Phase 4A: Added a lazy-loaded, session-only workbook and retained the separate spreadsheet warm-up. Documented the sparse model and navigation guard. Formula entries remain raw until 4B.
- Phase 3: Added English and Odia timed tests, a pure scoring engine, editing rules, persisted scores and retry. Documented practice formulas, weak keys, timing and result fields in CONTRACTS.md. All 12 Node tests and the production build passed. Chromium checks covered accelerated expiry, composition, editing modes, persistence, warm-ups and responsive layouts. Detailed reports and exports remain in Phase 6.
- Phase 2: Added local persistence, practice preset selection and English/Odia warm-ups. Documented findPreset and sample task formats in CONTRACTS.md. Build, four Node tests and Chromium checks at 360, 768 and 1280 pixels passed. Targets are illustrative. Warm-ups remain unscored.
- Phase 1: Adopted the React view and Zustand contracts. Added the Vite entry point, Tailwind plugin, module folders and local warm-ups. The scored view APIs and persistence remain scheduled for Phases 2–7. Production build and Chromium interaction checks passed at 360, 768 and 1280 pixels.
- Phase 0: Confirmed the original setup on Twilight445/SkillLab at commit 0785b90.
- 2026-12-27: Initialized AGENTS.md, CONTRACTS.md, and PROGRESS.md (Vite + React 19 + Tailwind v4 + Zustand + Phase 0 GitHub Setup).

- Phase 4D MVP: Added five collapsible ribbon tabs and selected-range data tools. Documented processRange and cell rules. Build, 121 Node tests and Chromium checks passed. Filtering is a read-only preview. In-grid filters and multi-key sorting are deferred.

- Phase 5 MVP: Added #word, two editable formatting drills with checklists, manual scoring, saved results and retry. Retained the warm-up. Updated the task and result contracts. Build and 123 Node tests passed. Chromium verified editing, lists, undo/redo, discard protection, score persistence, retry and narrow layout. Documents are session-only.

- Phase 5B MVP: Added the #presentation route, Chilika Lake assignment, editable slides, themes, layouts, bullets, slide show and saved self-scores. Documented deck and score contracts. Build and 126 tests passed. Chromium verified editing, reordering, slide show, discard protection, deletion, submission, persistence, retry and narrow layout. Slides are session-only.

- Phase 6: Added saved attempt selection and selected-result retry, Canvas PNG reports and JSON diagnostics for typing, Word and PowerPoint. Documented report inputs and downloads. Workbook practice remains unscored. Production build and 130 tests passed. Chromium verified all six downloads, saved history, empty state, narrow layout and previous-attempt retries.

- Phase 7: Unified all four skill launches, warm-ups, typing presets and recent results on the dashboard. Centralized navigation and unsaved-work prompts. Added local attempt links and updated scorecard contracts. Production build and 132 tests passed. Chromium verified layouts at 360–1366 px, warm-ups, module launches, discard protection, scorecard links, reloads, retries and downloads without console errors.

- Phase 8: Added the PWA manifest, icons, precaching, dashboard connectivity and installation UI, update handling and an offline smoke test. Production build and 132 Node tests passed. Chromium verified installability under /SkillLab/, offline reload, first use of all four modules, saved results and downloads with the server stopped, update waiting, disabled storage fallback and dashboard regression checks. No public deployment performed.
