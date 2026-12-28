import { useRef } from 'react'

export default function Help() {
  const dialog = useRef(null)
  return <>
    <button className="circle" aria-label="Practice help" onClick={() => dialog.current.showModal()}>?</button>
    <dialog ref={dialog} aria-labelledby="help-title">
      <h2 id="help-title">How to practice</h2>
      <p>Open a skill from the dashboard. Choose a typing preset for English or Odia practice. Check the official exam notice for scoring rules.</p>
      <p>Warm-ups are untimed and unscored. Closing an exercise clears your answers.</p>
      <p>For a timed test, choose a preset and open Timed typing test. The timer starts when you type. Only completed attempts are scored. Leaving early discards your work.</p>
      <p>Word and PowerPoint use self-assessment checklists. The spreadsheet is for unscored practice. Leaving an editor clears the work.</p>
      <p>Open Recent results or Scorecard to review, retry or download a saved attempt. Results stay in this browser when local storage is available.</p>
      <form method="dialog"><button className="action">Got it</button></form>
    </dialog>
  </>
}
