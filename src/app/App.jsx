import { useEffect } from 'react'
import { useExamStore } from '../core/useExamStore'
import Home from './home/Home'
import Help from './help/Help'
import Scorecard from '../modules/scorecard/ScorecardView'
import logo from './logo.svg'

export default function App() {
  const route = useExamStore(state => state.activeRoute)
  const setRoute = useExamStore(state => state.setRoute)
  const report = route === 'scorecard'
  useEffect(() => {
    function navigate() {
      setRoute(location.hash === '#scorecard' ? 'scorecard' : 'home')
      window.scrollTo(0, 0)
    }
    if (location.hash) navigate()
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [setRoute])
  useEffect(() => {
    document.title = (report ? 'Scorecard' : 'Practice') + ' • Odisha ExamLab'
  }, [report])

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
    <main className="wrap py-8 md:py-11">{report ? <Scorecard /> : <Home />}</main>
  </>
}
