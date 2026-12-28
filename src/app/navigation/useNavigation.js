import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useExamStore } from '../../core/useExamStore'
import { findPreset } from '../../data/presets'
import { destination, titles, warnings } from './routes'

export function useNavigation() {
  const route = useExamStore(state => state.activeRoute)
  const dirty = useRef(false)
  const [attempt,setAttempt] = useState(null)
  const [wordId,setWordId] = useState(null)

  useLayoutEffect(() => {
    function navigate() {
      const target = destination(location.hash)
      const current = useExamStore.getState()
      if (target.route !== current.activeRoute) {
        if (dirty.current && !window.confirm(warnings[current.activeRoute])) {
          history.replaceState(null,'','#'+current.activeRoute)
          return
        }
        dirty.current = false
        if (target.route !== 'word') setWordId(null)
        current.setRoute(target.route)
      }
      setAttempt(target.attempt)
      window.scrollTo(0,0)
    }
    navigate()
    window.addEventListener('hashchange',navigate)
    return () => window.removeEventListener('hashchange',navigate)
  },[])

  useEffect(() => { document.title = titles[route]+' • Odisha ExamLab' },[route])

  function finish(result) {
    dirty.current = false
    setWordId(null)
    setAttempt(null)
    history.replaceState(null,'','#scorecard')
    useExamStore.getState().saveResult(result)
    window.scrollTo(0,0)
  }

  function selectAttempt(result) {
    const index = useExamStore.getState().history.indexOf(result)
    if (index < 0) return
    history.replaceState(null,'','#scorecard/'+(index+1))
    setAttempt(index)
  }

  function retry(result) {
    if (result.type === 'word') setWordId(result.taskId)
    if (result.type === 'typing') useExamStore.getState().setSelectedExam(findPreset(result.examId)?.id ?? null)
    location.hash = result.type
  }

  return { route, attempt, selectAttempt, wordId, finish, retry, onDirty:changed => { dirty.current = changed } }
}
