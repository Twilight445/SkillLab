# Module Contracts (Public APIs)

> Agents: Read this file instead of opening module internals to check how modules connect.

## 1. src/core/useExamStore.js (Zustand + persist)
- Storage key: 'examlab_skill_store'
- State & Actions:
  - selectedExamId: string | null
  - setSelectedExam(examId)
  - activeRoute: 'home' | 'typing' | 'spreadsheet' | 'word' | 'scorecard'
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
- Component (TypingView.jsx):
  <TypingView preset={preset} passage={passage} onComplete={(result) => {}} />

## 4. src/modules/spreadsheet/
- Grader (grader.js — pure JS, zero React/DOM):
  gradeSpreadsheet({ taskSpec, userCells })
  Returns: { score, maxScore, checks: [{ cell, expectedFormula, actualFormula, expectedVal, actualVal, passed }] }
- Component (SpreadsheetView.jsx):
  <SpreadsheetView taskSpec={taskSpec} onComplete={(result) => {}} />

## 5. src/modules/word-drill/
- Component (WordDrillView.jsx):
  <WordDrillView taskSpec={taskSpec} onComplete={(result) => {}} />

## 6. src/modules/scorecard/
- Helpers (export.js):
  exportDiagnosticJson(result)
  downloadScorecardPng(result, preset)
- Component (ScorecardView.jsx):
  <ScorecardView result={result} preset={preset} onRetry={() => {}} />
