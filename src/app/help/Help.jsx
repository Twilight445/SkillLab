import { useRef } from 'react'

export default function Help() {
  const dialog = useRef(null)
  return <>
    <button className="circle" aria-label="Practice help" onClick={() => dialog.current.showModal()}>?</button>
    <dialog ref={dialog} aria-labelledby="help-title">
      <h2 id="help-title">How to practice</h2>
      <p>Choose a skill and try the warm-up. Reveal the answer or example to check your work.</p>
      <p>Warm-ups are untimed and unscored. Closing an exercise clears your answers.</p>
      <p>For a timed test, choose a preset and open Timed typing test. The timer starts when you type. Only completed attempts are scored. Leaving early discards your work.</p>
      <form method="dialog"><button className="action">Got it</button></form>
    </dialog>
  </>
}
