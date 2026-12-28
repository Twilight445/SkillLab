import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, List, MonitorPlay, Presentation, RotateCcw, SquarePlus, Trash2 } from 'lucide-react'
import { assignment } from '../../data/presentation/task'
import { createDeck, editDeck, selfScore } from './deck'
import Slide from './slide/Slide'
import SlideShow from './show/SlideShow'
import './presentation.css'

export default function PresentationView({ onDirty,onComplete }) {
  const [deck,setDeck] = useState(() => createDeck(assignment))
  const [marked,setMarked] = useState([])
  const [show,setShow] = useState(false)
  const [dirty,setDirty] = useState(false)
  const active = useRef(null)
  const { index, slides, theme } = deck
  const slide = slides[index]
  const result = selfScore(assignment,marked)
  useEffect(() => {
    active.current?.scrollIntoView({ block:'nearest',inline:'nearest' })
  },[index,slides.length])
  useEffect(() => {
    if (!dirty) return
    function warn(e) { e.preventDefault(); e.returnValue = true }
    window.addEventListener('beforeunload',warn)
    return () => window.removeEventListener('beforeunload',warn)
  },[dirty])
  function flag(value) {
    setDirty(value)
    onDirty(value)
  }
  function edit(action) {
    setDeck(editDeck(deck,action))
    flag(true)
  }
  function reset() {
    if (dirty && !window.confirm('Restore the starter slides and clear the checklist?')) return
    setDeck(createDeck(assignment))
    setMarked([])
    flag(false)
  }
  function submit() {
    if (window.confirm('Save your self-score and close the slides? Only the checklist result is saved.')) {
      onComplete({ ...result,completedAt:new Date().toISOString() })
    }
  }
  return <main className="ppt" data-theme={theme}>
    <header>
      <a href="#home"><ArrowLeft size={16}/> Practice</a>
      <h1><Presentation size={19}/> PowerPoint practice</h1>
      <button onClick={reset}><RotateCcw size={16}/> Reset</button>
    </header>
    <div className="ppt-tools">
      <button onClick={() => edit({type:'add'})}><SquarePlus size={18}/> New slide</button>
      <button aria-label="Delete slide" title="Delete slide" disabled={slides.length===1}
        onClick={() => window.confirm('Delete slide '+(index+1)+'?') && edit({type:'delete'})}><Trash2 size={17}/></button>
      <button title="Move earlier" aria-label="Move earlier" disabled={!index} onClick={() => edit({type:'move',offset:-1})}><ArrowLeft size={17}/></button>
      <button title="Move later" aria-label="Move later" disabled={index===slides.length-1} onClick={() => edit({type:'move',offset:1})}><ArrowRight size={17}/></button>
      <label>Layout <select value={slide.cover ? 'Title' : 'Content'} onChange={e => edit({type:'change',patch:{cover:e.target.value==='Title'}})}>
        <option>Title</option><option>Content</option>
      </select></label>
      <button aria-pressed={slide.bullets} onClick={() => edit({type:'change',patch:{bullets:!slide.bullets}})}><List size={18}/> Bullets</button>
      <label>Theme <select value={theme} onChange={e => edit({type:'theme',theme:e.target.value})}>
        <option>Sunset</option><option>Lagoon</option><option>Indigo</option>
      </select></label>
      <button className="ppt-play" onClick={() => setShow(true)}><MonitorPlay size={18}/> Slide show</button>
    </div>
    <div className="ppt-rail" aria-label="Slides">
      {slides.map((item,i) => <button key={i} ref={index===i ? active : null} aria-current={index===i ? 'true' : undefined}
        aria-label={'Slide '+(i+1)+' '+item.title} onClick={() => setDeck({...deck,index:i})}>
        {i+1}<Slide slide={item}/>
      </button>)}
    </div>
    <section className="ppt-stage">
      <Slide key={index} slide={slide} change={patch => edit({type:'change',patch})}/>
      <small>Slide {index+1} of {slides.length} · Click text to edit. Use one line per bullet.</small>
    </section>
    <aside>
      <strong>Unofficial practice</strong>
      <h2>{assignment.heading}</h2>
      <p>Complete the presentation and tick each task you finish.</p>
      <h3>Checklist <span>{result.score} / {result.maxScore}</span></h3>
      {result.checks.map(({label,done},i) => <label key={label}>
        <input type="checkbox" checked={done} onChange={() => {
          setMarked(done ? marked.filter(n => n !== i) : [...marked,i])
          flag(true)
        }}/>{label}
      </label>)}
      <button onClick={submit}>Submit self-score</button>
      <small>One mark per checked task. Slides are discarded when you leave.</small>
    </aside>
    {show && <SlideShow slides={slides} close={() => setShow(false)}/>}
  </main>
}
