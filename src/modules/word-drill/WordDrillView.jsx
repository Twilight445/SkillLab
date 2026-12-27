import { useState } from 'react'
import { WORD_TASKS } from '../../data/word-drill/tasks'

export default function WordDrillView({ taskSpec = WORD_TASKS[0] }) {
  const [bold, setBold] = useState(false)
  const [center, setCenter] = useState(false)
  return <>
    <p>{taskSpec.prompt}</p>
    <div className="flex gap-3">
      <button className="action" aria-pressed={bold} onClick={() => setBold(!bold)}>Bold</button>
      <button className="action" aria-pressed={center} onClick={() => setCenter(!center)}>Center</button>
    </div>
    <div className={'my-4 border p-4 ' + (bold ? 'font-bold ' : '') + (center ? 'text-center' : '')}>{taskSpec.heading}</div>
    <p role="status">{bold === taskSpec.rubric.bold && center === taskSpec.rubric.center ? 'Correct formatting!' : 'Try the formatting buttons above.'}</p>
  </>
}
