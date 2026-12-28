import { useEffect, useState } from 'react'
import { ArrowLeft, FileText, RotateCcw, CheckCheck } from 'lucide-react'
import { WORD_DRILLS } from '../../data/word-drill/tasks'
import Editor from './editor/Editor'
import { audit } from './audit'
import './word.css'

export default function WordDrillView({ taskSpec, initialId, onComplete, onDirty }) {
  const [task,setTask] = useState(() => taskSpec ?? WORD_DRILLS.find(item => item.id === initialId) ?? WORD_DRILLS[0])
  const [revision,setRevision] = useState(0)
  const [marked,setMarked] = useState([])
  const [dirty,setDirty] = useState(false)
  const result = audit(task,marked)
  useEffect(() => {
    if (!dirty) return
    function warn(e) { e.preventDefault(); e.returnValue = true }
    window.addEventListener('beforeunload',warn)
    return () => window.removeEventListener('beforeunload',warn)
  }, [dirty])

  function change(value) {
    setDirty(value)
    onDirty?.(value)
  }
  function start(next) {
    if (dirty && !window.confirm('Discard this document and reset the checklist?')) return
    setTask(next)
    setRevision(revision+1)
    setMarked([])
    change(false)
  }
  function submit() {
    if (!window.confirm('Save your self-score and close the document? Only the checklist result is saved.')) return
    onComplete({ ...result,completedAt:new Date().toISOString() })
  }
  return <main className="word-practice">
    <header>
      <a href="#home"><ArrowLeft size={17}/> Practice</a>
      <h1><FileText size={20}/> Word practice</h1>
      <button onClick={() => start(task)}><RotateCcw size={16}/> Reset</button>
    </header>
    <Editor key={revision} task={task} changed={() => change(true)}/>
    <aside>
      <div className="word-label">Unofficial practice</div>
      {taskSpec ? <h2>{task.heading}</h2> : <select aria-label="Choose drill" value={task.id}
        onChange={e => start(WORD_DRILLS.find(item => item.id === e.target.value))}>
        {WORD_DRILLS.map(item => <option key={item.id} value={item.id}>{item.heading}</option>)}
      </select>}
      <p>Select text on the page and use the toolbar to format it. Tick each task you complete.</p>
      <h2>Checklist <span>{result.score} / {result.maxScore}</span></h2>
      <progress value={result.score} max={result.maxScore} aria-label="Tasks completed"/>
      {task.checklist.map((label,i) => <label key={label}>
        <input type="checkbox" checked={marked.includes(i)} onChange={e => {
          setMarked(e.target.checked ? [...marked,i] : marked.filter(item => item !== i))
          change(true)
        }}/>{label}
      </label>)}
      <button className="word-submit" onClick={submit}><CheckCheck size={18}/> Submit self-score</button>
      <small>One mark per checked task. Your document is cleared when you leave.</small>
    </aside>
  </main>
}
