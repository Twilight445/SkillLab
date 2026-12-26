import { useState } from 'react'

export default function WordDrillView() {
  const [bold, setBold] = useState(false)
  const [center, setCenter] = useState(false)
  return <>
    <p>Make the heading bold and center it.</p>
    <div className="flex gap-3">
      <button className="action" aria-pressed={bold} onClick={() => setBold(!bold)}>Bold</button>
      <button className="action" aria-pressed={center} onClick={() => setCenter(!center)}>Center</button>
    </div>
    <div className={'my-4 border p-4 ' + (bold ? 'font-bold ' : '') + (center ? 'text-center' : '')}>Office Notice</div>
    <p role="status">{bold && center ? 'Correct formatting!' : 'Try the formatting buttons above.'}</p>
  </>
}
