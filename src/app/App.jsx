import TypingView from '../modules/typing/TypingView'
import { TIMED_PASSAGES } from '../data/typing/timed'
import { findPreset, GENERAL_PRESET } from '../data/presets'
import { lazy, Suspense } from 'react'
import { useExamStore } from '../core/useExamStore'
import { useNavigation } from './navigation/useNavigation'
import Home from './home/Home'
import Help from './help/Help'
import Scorecard from '../modules/scorecard/ScorecardView'
import logo from './logo.svg'

const Presentation = lazy(() => import('../modules/presentation/PresentationView'))
const Word = lazy(() => import('../modules/word-drill/WordDrillView'))
const Workbook = lazy(() => import('../modules/spreadsheet/SpreadsheetView'))

export default function App() {
  const { route, attempt, selectAttempt, wordId, onDirty, finish, retry } = useNavigation()
  const selected = useExamStore(state => state.selectedExamId)
  const result = useExamStore(state => state.lastResult)
  const attempts = useExamStore(state => state.history)
  const preset = findPreset(selected) ?? GENERAL_PRESET
  const previous = findPreset(result?.examId) ?? GENERAL_PRESET
  const typing = route === 'typing'
  const report = route === 'scorecard'
  if (route === 'presentation') return <Suspense fallback={<p role="status">Opening slides…</p>}>
    <Presentation onDirty={onDirty} onComplete={finish} />
  </Suspense>

  if (route === 'word') return <Suspense fallback={<p role="status">Opening Word…</p>}>
    <Word initialId={wordId} onDirty={onDirty} onComplete={finish} />
  </Suspense>

  if (route === 'spreadsheet') return <Suspense fallback={<p role="status">Opening workbook…</p>}>
    <Workbook onDirty={onDirty} />
  </Suspense>

  return <>
    <header className="border-b-2 bg-white">
      <div className="wrap flex flex-wrap items-center justify-between gap-4 py-5">
        <a href="#home" className="flex items-center gap-2 text-2xl font-black tracking-tight">
          <img src={logo} width="39" height="39" alt="" />Odisha ExamLab
        </a>
        <nav className="flex items-center gap-6 font-bold sm:gap-9">
          <a href="#home" aria-current={route === 'home' ? 'page' : undefined}>Practice</a>
          <a href="#scorecard" aria-current={report ? 'page' : undefined}>Scorecard</a>
          <Help />
        </nav>
      </div>
    </header>
    <main className="wrap py-7 md:py-8">
      {report ? <Scorecard onSelect={selectAttempt} initialResult={attempt === null ? undefined : attempts[attempt] ?? null} history={attempts} result={result} preset={previous} onRetry={retry} />
        : typing ? <TypingView preset={preset} passage={TIMED_PASSAGES[preset.language]}
            onStart={() => { onDirty(true) }} onComplete={finish} />
        : <Home history={attempts} />}
    </main>
  </>
}
