import { useEffect, useRef, useState } from 'react'

export function useCalculation(sheets) {
  const worker = useRef(null)
  const revision = useRef(0)
  const [state,setState] = useState({ results: {}, errors: {}, busy: true })
  useEffect(() => {
    const instance = new Worker(new URL('./calculation.worker.js', import.meta.url), { type: 'module' })
    worker.current = instance
    instance.onmessage = ({data}) => {
      if (revision.current === data.revision) setState({ ...data, busy: false })
    }
    instance.onerror = () => setState({ results: {}, errors: {}, failed: true })
    return () => instance.terminate()
  }, [])
  useEffect(() => {
    const now = new Date()
    const timestamp = now.getTime() - now.getTimezoneOffset()*60000
    setState(state => ({ ...state, busy: true }))
    worker.current.postMessage({ revision: ++revision.current, sheets, timestamp })
  }, [sheets])
  return state
}
