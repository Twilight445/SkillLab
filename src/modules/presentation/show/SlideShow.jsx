import { useEffect, useRef, useState } from 'react'
import Slide from '../slide/Slide'

export default function SlideShow({ slides, close }) {
  const dialog = useRef(null)
  const [index,setIndex] = useState(0)
  useEffect(() => { dialog.current.showModal() },[])
  function keys(e) {
    if (e.key === 'ArrowRight' || e.key === 'PageDown') setIndex(Math.min(slides.length-1,index+1))
    if (e.key === 'ArrowLeft' || e.key === 'PageUp') setIndex(Math.max(0,index-1))
  }
  return <dialog ref={dialog} className="ppt-show" aria-label="Slide show" onCancel={close} onKeyDown={keys}>
    <Slide slide={slides[index]}/>
    <footer>
      <button disabled={!index} onClick={() => setIndex(index-1)}>← Previous</button>
      <span aria-live="polite">{index+1} / {slides.length}</span>
      <button disabled={index === slides.length-1} onClick={() => setIndex(index+1)}>Next →</button>
      <button onClick={close}>End show</button>
    </footer>
  </dialog>
}
