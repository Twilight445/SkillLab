import { useState } from 'react'
import { downloadScorecardPng,exportDiagnosticJson } from './export'

export default function Downloads({ result,preset }) {
  const [error,setError] = useState('')
  const [busy,setBusy] = useState(false)
  async function save(format) {
    setBusy(true)
    setError('')
    try {
      if (format === 'PNG') await downloadScorecardPng(result,preset)
      else exportDiagnosticJson(result)
    } catch {
      setError('Could not prepare the '+format+' download. Try again or choose the other format.')
    } finally {
      setBusy(false)
    }
  }
  return <div className="flex flex-wrap gap-3 border-t mt-6 pt-5">
    {['PNG','JSON'].map(format => <button key={format} disabled={busy} onClick={() => save(format)}
      className="rounded-xl border-2 px-4 py-2 font-bold bg-white hover:bg-violet-100 disabled:opacity-50">
      Download {format}
    </button>)}
    {error && <p role="alert" className="text-red-800">{error}</p>}
  </div>
}
