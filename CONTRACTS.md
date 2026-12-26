# Module Contracts (Public APIs)

> Agents: Read this file instead of opening module internals to check how modules connect.

## 1. core/store.js & core/bus.js
- getState(key) / setState(key, value) — Persists automatically to localStorage under examlab_skill_*.
- emit(eventName, payload) / on(eventName, handler) — Standard events:
  - exam:selected   -> { examId }
  - test:completed  -> TestResult object (triggers Scorecard)
  - module:navigate -> { route: 'home' | 'typing' | 'spreadsheet' | 'word' | 'scorecard' }

## 2. data/presets.js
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

## 3. modules/typing/
- Engine (engine.js — pure JS, no DOM):
  evaluateTyping({ referenceText, typedText, durationSec, preset })
  Returns: { grossWpm, netWpm, accuracy, fullMistakes, halfMistakes, skippedWords, extraWords, weakKeys, passed }
- UI (index.js):
  mountTyping(containerEl, { preset, passage, onComplete })

## 4. modules/spreadsheet/
- Grader (grader.js — pure JS, no DOM):
  gradeSpreadsheet({ taskSpec, userCells })
  Returns: { score, maxScore, checks: [{ cell, expectedFormula, actualFormula, expectedVal, actualVal, passed }] }
- UI (index.js):
  mountSpreadsheet(containerEl, { taskSpec, onComplete })

## 5. modules/word-drill/
- UI (index.js):
  mountWordDrill(containerEl, { taskSpec, onComplete })

## 6. modules/scorecard/
- UI (index.js):
  mountScorecard(containerEl, { result, preset })
  Includes exportDiagnosticJson(result) and downloadScorecardPng(result, preset).
