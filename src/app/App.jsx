import TypingView from '../modules/typing/TypingView'
import { TIMED_PASSAGES } from '../data/typing/timed'
import { findPreset, GENERAL_PRESET } from '../data/presets'
import { lazy, Suspense, useEffect, useRef } from 'react'
import { useExamStore } from '../core/useExamStore'
import Home from './home/Home'
import Help from './help/Help'
import Scorecard from '../modules/scorecard/ScorecardView'
import logo from './logo.svg'

const Presentation = lazy(() => import('../modules/presentation/PresentationView'))
const Word = lazy(() => import('../modules/word-drill/WordDrillView'))
const Workbook = lazy(() => import('../modules/spreadsheet/SpreadsheetView'))

export default function App() {
  const route = useExamStore(state => state.activeRoute)
  const setRoute = useExamStore(state => state.setRoute)
  const active = useRef(false)
  const dirty = useRef(false)
  const slideDirty = useRef(false)
  const wordDirty = useRef(false)
  const retryWord = useRef(null)
  const selected = useExamStore(state => state.selectedExamId)
  const result = useExamStore(state => state.lastResult)
  const attempts = useExamStore(state => state.history)
  const preset = findPreset(selected) ?? GENERAL_PRESET
  const previous = findPreset(result?.examId) ?? GENERAL_PRESET
  const typing = route === 'typing'
  const report = route === 'scorecard'
  useEffect(() => {
    function navigate() {
      const target = location.hash.slice(1)
      if (slideDirty.current && target !== 'presentation') {
        if (!window.confirm('Discard your slides and checklist?')) {
          history.replaceState(null, '', '#presentation')
          return
        }
        slideDirty.current = false
      }
      if (wordDirty.current && target !== 'word') {
        if (!window.confirm('Leave Word and discard this document and checklist?')) {
          history.replaceState(null, '', '#word')
          return
        }
        wordDirty.current = false
      }
      if (dirty.current && target !== 'spreadsheet') {
        if (!window.confirm('Leave practice and discard your workbook?')) {
          history.replaceState(null, '', '#spreadsheet')
          return
        }
        dirty.current = false
      }
      if (active.current && target !== 'typing') {
        if (!window.confirm('Exit this test and discard your typing?')) {
          history.replaceState(null, '', '#typing')
          return
        }
        active.current = false
      }
      setRoute(['scorecard', 'typing', 'spreadsheet', 'word', 'presentation'].includes(target) ? target : 'home')
      window.scrollTo(0, 0)
    }
    if (location.hash) navigate()
    else if (['typing','word','presentation'].includes(useExamStore.getState().activeRoute)) history.replaceState(null, '', '#' + useExamStore.getState().activeRoute)
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [setRoute])
  useEffect(() => {
    document.title = (route === 'presentation' ? 'PowerPoint practice' : route === 'word' ? 'Word practice' : route === 'spreadsheet' ? 'Workbook' : report ? 'Scorecard' : typing ? 'Timed typing' : 'Practice') + ' • Odisha ExamLab'
  }, [route, report, typing])

  function finish(attempt) {
    active.current = false
    slideDirty.current = false
    wordDirty.current = false
    history.replaceState(null, '', '#scorecard')
    useExamStore.getState().saveResult(attempt)
    window.scrollTo(0, 0)
  }

  function retry(result) {
    if (result.type === 'presentation') {
      location.hash = 'presentation'
      return
    }
    if (result.type === 'word') {
      retryWord.current = result.taskId
      location.hash = 'word'
      return
    }
    useExamStore.getState().setSelectedExam(findPreset(result.examId)?.id ?? null)
    location.hash = 'typing'
  }

  if (route === 'presentation') return <Suspense fallback={<p role="status">Opening slides…</p>}>
    <Presentation onDirty={changed => { slideDirty.current = changed }} onComplete={finish} />
  </Suspense>

  if (route === 'word') return <Suspense fallback={<p role="status">Opening Word…</p>}>
    <Word initialId={retryWord.current} onDirty={changed => { wordDirty.current = changed }} onComplete={finish} />
  </Suspense>

  if (route === 'spreadsheet') return <Suspense fallback={<p role="status">Opening workbook…</p>}>
    <Workbook onDirty={changed => { dirty.current = changed }} />
  </Suspense>

  return <>
    <header className="border-b-2 bg-white">
      <div className="wrap flex flex-wrap items-center justify-between gap-4 py-5">
        <a href="#home" className="flex items-center gap-2 text-2xl font-black tracking-tight">
          <img src={logo} width="39" height="39" alt="" />Odisha ExamLab
        </a>
        <nav className="flex items-center gap-6 font-bold sm:gap-9">
          <a href="#home" aria-current={!report ? 'page' : undefined}>Practice</a>
          <a href="#scorecard" aria-current={report ? 'page' : undefined}>Scorecard</a>
          <Help />
        </nav>
      </div>
    </header>
    <main className="wrap py-8 md:py-11">
      {report ? <Scorecard history={attempts} result={result} preset={previous} onRetry={retry} />
        : typing ? <TypingView preset={preset} passage={TIMED_PASSAGES[preset.language]}
            onStart={() => { active.current = true }} onComplete={finish} />
        : <Home />}
    </main>
  </>
}
