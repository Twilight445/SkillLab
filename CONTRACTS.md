# Module Contracts (Public APIs)

> Agents: Read this file instead of opening module internals to check how modules connect.

## 1. src/core/useExamStore.js (Zustand + persist)
- Storage key: 'examlab_skill_store'
- State & Actions:
  - selectedExamId: string | null
  - setSelectedExam(examId)
  - activeRoute: 'home' | 'typing' | 'spreadsheet' | 'word' | 'presentation' | 'scorecard'
  - setRoute(route)
  - lastResult: TestResult | null
  - history: TestResult[]
  - saveResult(result) -> appends to history, sets lastResult, switches route to 'scorecard'

## 2. src/data/presets.js
- EXAM_PRESETS (Array of objects):
  {
    id: 'ossc-cgl',
    name: 'OSSC CGLRE Skill Test',
    language: 'en' | 'or',
    durationSec: 600,
    minWpm: 35,
    minAccuracy: 95,
    backspaceMode: 'full' | 'word' | 'none',
    highlightCurrentWord: true
  }

### Sample data
- findPreset(id) returns the matching practice preset or undefined. Targets are illustrative.
- src/data/typing/passages.js exports PASSAGES with en and or arrays of strings.
- src/data/spreadsheet/tasks.js exports SPREADSHEET_TASKS with { id, prompt, cells, checks: [{ cell, expectedFormula, expectedVal }] }.
- src/data/word-drill/tasks.js exports WORD_TASKS with { id, prompt, heading, rubric: { bold, center } }.

## 3. src/modules/typing/
- Engine (engine.js — pure JS, zero React/DOM):
  evaluateTyping({ referenceText, typedText, durationSec, preset })
  Returns: { grossWpm, netWpm, accuracy, fullMistakes, halfMistakes, skippedWords, extraWords, weakKeys, passed }
  - durationSec must be positive and finite. WPM uses five NFC grapheme clusters per word with whitespace trimmed and collapsed to single spaces.
  - Align all typed words to a reference prefix, preferring exact matches on ties. Count the last typed token even when incomplete. Ignore unread trailing reference words.
  - Full mistakes include substitutions, skipped words and extra words. Case or punctuation differences cost half per affected word. Accuracy is 100 × (1 − weighted mistakes / (typed words + skips)), or zero for no words. Net WPM subtracts weighted mistakes per minute with a zero floor. Compare unrounded values against both practice targets.
  - weakKeys is an array of { key, count } sorted by descending frequency. Count expected graphemes for substitutions and deletions and entered graphemes for insertions within mismatched words.
- Component (TypingView.jsx):
  <TypingView preset={preset} passage={passage} onComplete={(result) => {}} />
  - Supply a nonempty passage from TIMED_PASSAGES in src/data/typing/timed.js. It repeats at the end. Optional onStart() signals the first committed input.
  - onComplete receives the engine fields plus { type: 'typing', examId, language, durationSec, completedAt } with an ISO deadline. The shell calls saveResult once. Raw attempts stay in memory. General practice uses GENERAL_PRESET when selectedExamId is null.

## 4. src/modules/spreadsheet/
- Phase 4C MVP: sheets may include sparse styles[row][column] and merges (inclusive top, bottom, left, right rectangles). The top-left cell owns merged content. A batch action replaces sheets in one undo step. Formatting never changes raw input.
- Phase 4D MVP: data-tools/operations.js exports processRange(sheet, range, results, options). Set mode to 'Sort', 'Remove duplicates' or 'Filter'. header is boolean, key is a zero-based column offset, direction is 1 or -1. Sort and deduplication return a new sheet for a batch action. Filter returns matching cell rows with original coordinates for read-only review. Select the entire table, up to 10,000 unmerged cells.
- Optional style.condition and style.validation use { op, target, color? }. Conditional fill and filters compare calculated values. Validation checks nonblank raw input on edit, paste and fill against a list or numeric threshold. Clearing formats preserves validation.
- copyRange and changeRange use rectangular snapshots with source coordinates for relative formula translation. Formatting, copy, paste and fill accept up to 10,000 cells per operation. restructure(sheets, current, axis, at, delta) inserts or deletes one row or column and updates dependent references across sheets.
- Phase 4A: #spreadsheet loads <SpreadsheetView onDirty={handler} /> for session-only practice. The optional handler receives a boolean for the navigation guard. Warmup.jsx keeps the original taskSpec exercise separate.
- workbook/model.js exports createBook() and reduceBook(book, action). Each sheet has an id, name and sparse rows[row][column] of raw strings. Coordinates are zero-based, with A1 through IV10000 shown in the UI. Missing cells read as empty strings. Sheet renames and deletions update explicit references in the same undo step.
- Phase 4B: engine/index.js is the headless public API. Formula inputs include the leading equals sign. Use the same timestamp (milliseconds since the Unix epoch, UTC calendar fields) for all calculations in an examination.
  - parseFormula(formula) returns an expression tree. Invalid syntax throws FormulaError. translateFormula({ formula, rowOffset, columnOffset }) adjusts unlocked reference components and returns a formula string.
  - evaluateFormula({ formula, workbook, sheetId, address, timestamp }) evaluates at an A1 address without changing the workbook. Returns a number, boolean, string or spreadsheet error code.
  - calculateWorkbook({ workbook, timestamp }) returns { results, errors, evaluated }. Only formula cells appear in results[sheetId][row][column]. errors maps "sheetId:row:column" to error codes. evaluated counts recalculated formulas.
  - createCalculator() returns a calculator with the same arguments and output, retaining the parsed expression and dependency caches between calls. One instance per workbook. The worker accepts { revision, sheets, timestamp } and echoes revision with the calculation output. Clients discard older revisions.
- Planned grader (grader.js — pure JS, zero React/DOM):
  gradeSpreadsheet({ taskSpec, userCells })
  Returns: { score, maxScore, checks: [{ cell, expectedFormula, actualFormula, expectedVal, actualVal, passed }] }
- Planned scored mode (SpreadsheetView.jsx):
  <SpreadsheetView taskSpec={taskSpec} onComplete={(result) => {}} />

## 5. src/modules/word-drill/
- #word opens WordDrillView. Warmup.jsx still uses WORD_TASKS. WORD_DRILLS in the same data file adds paragraphs and checklist (string arrays) to each task.
- Optional taskSpec provides a single drill. Otherwise initialId selects a built-in drill. onDirty(boolean) signals pending document or checklist changes.
- audit(task, marked) accepts checked indices and awards one mark per distinct checked item. onComplete receives { type: 'word', taskId, heading, checks: [{label, done}], score, maxScore, completedAt } with an ISO timestamp. The score is self-assessed. Only the result persists. Retry starts the same drill from scratch.
- Component (WordDrillView.jsx):
  <WordDrillView taskSpec={taskSpec} onComplete={(result) => {}} />

## 6. src/modules/scorecard/
- Helpers (export.js):
  exportDiagnosticJson(result)
  downloadScorecardPng(result, preset)
- Component (ScorecardView.jsx):
  <ScorecardView result={result} preset={preset} history={history} onRetry={selectedResult => {}} />
- Optional history is ordered oldest first. The view selects the latest supported attempt by default. Selecting an earlier attempt changes the report, downloads and retry without overwriting lastResult.
- Supported results are typing, word and presentation. PNG reports include practice targets or self-assessment details. JSON includes only the selected attempt’s diagnostic fields, excluding raw practice content. downloadScorecardPng returns a promise.

## 7. src/modules/presentation/
- #presentation opens PresentationView with onDirty(boolean) and onComplete(result). src/data/presentation/task.js provides assignment with id, heading, slides and checklist.
- createDeck(assignment) returns { slides, index, theme }. editDeck(deck, action) handles change, move, add, delete and theme. Each slide has title, body, cover and bullets.
- selfScore(assignment, marked) counts distinct checked indices. Submission adds completedAt (ISO) to { type: 'presentation', taskId, heading, checks, score, maxScore }. Only results persist. Retry restores the starter slides.

## 8. src/app/navigation/
- useNavigation() handles the six activeRoute values, page titles, completion, retry and discard prompts. An empty or unknown hash opens the dashboard. #scorecard opens the latest supported attempt.
- #scorecard/N refers to the one-based chronological position in this browser’s history. Home shows the three latest supported results. Missing attempts display an unavailable message.
- ScorecardView accepts optional initialResult (history object, null for missing, undefined for latest) and onSelect(result) to synchronize the selected attempt with the URL.

## 9. src/app/offline/
- Production only. service.js registers ./sw.js relative to the deployment directory. OfflineStatus reads snapshot() through subscribe(listener). Status is preparing, ready or unavailable. Connectivity, install prompt availability and waiting updates are independent.
- The generated service worker precaches the app shell, lazy modules, calculation worker and static assets. Waiting releases activate after existing clients close. No automatic reload. Practice state and result storage retain their existing lifetimes.
