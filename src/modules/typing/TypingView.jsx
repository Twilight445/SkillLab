import { memo, useEffect, useRef, useState } from 'react'
import { evaluateTyping } from './engine'
import { permitsEdit } from './editing'

function clock(seconds) {
  return [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, '0')).join(':')
}

const rules = { full: 'Unrestricted', word: 'Current word only', none: 'Disabled' }

const Passage = memo(function Passage({ passage, index, highlight, language }) {
  const box = useRef(null)
  const cursor = useRef(null)
  const words = passage.split(' ')
  const position = index % words.length
  useEffect(() => {
    const el = box.current
    const top = cursor.current.offsetTop
    if (top < el.scrollTop || top + cursor.current.offsetHeight > el.scrollTop + el.clientHeight) {
      el.scrollTop = Math.max(0, top - el.clientHeight / 3)
    }
  }, [index])
  return <div ref={box} lang={language} className="relative h-48 overflow-y-auto text-lg leading-9">
    {words.slice(0, position).join(' ')}{' '}
    <span ref={cursor} className={highlight ? 'rounded bg-amber-300 px-0.5' : ''}>{words[position]}</span>
    {' '}{words.slice(position + 1).join(' ')}
  </div>
})

export default function TypingView({ preset, passage, onComplete, onStart }) {
  const [remaining, setRemaining] = useState(preset.durationSec)
  const [text, setText] = useState('')
  const [warning, setWarning] = useState('')
  const input = useRef(null)
  const composing = useRef(false)
  const committed = useRef('')
  const deadline = useRef(0)
  const done = useRef(false)
  const words = text.match(/\S+/gu) ?? []
  const index = words.length - Number(/\S$/u.test(text))
  const reference = passage.trim().replace(/\s+/gu, ' ')

  function tick() {
    if (done.current || !deadline.current) return
    const seconds = Math.ceil((deadline.current - Date.now()) / 1000)
    if (seconds > 0) {
      setRemaining(seconds)
      return
    }
    done.current = true
    input.current.readOnly = true
    const typedText = committed.current
    const count = typedText.match(/\S+/gu)?.length ?? 0
    const cycles = Math.max(1, Math.ceil(count / reference.split(' ').length))
    const referenceText = Array(cycles).fill(reference).join(' ')
    const { durationSec, language, id: examId } = preset
    onComplete({
      type: 'typing', examId, language, durationSec, completedAt: new Date(deadline.current).toISOString(),
      ...evaluateTyping({ referenceText, typedText, durationSec, preset }),
    })
  }

  useEffect(() => {
    const el = input.current
    function restrict(event) {
      if (composing.current || event.isComposing) return
      const type = event.inputType
      if (/Paste|Drop|Cut|history|Replacement/.test(type)) {
        event.preventDefault()
        setWarning('Enter the passage manually.')
        return
      }
      if (preset.backspaceMode === 'full') return
      const locked = preset.backspaceMode === 'none' ? el.value.length : el.value.search(/\S*$/u)
      if (el.selectionStart < locked || (type.startsWith('delete') && el.selectionStart === locked &&
          el.selectionEnd === locked && !type.endsWith('Forward'))) {
        event.preventDefault()
        setWarning('Editing is restricted by this preset.')
      }
    }
    function beforeUnload(event) {
      if (!deadline.current || done.current) return
      event.preventDefault()
      event.returnValue = true
    }
    const timer = setInterval(tick, 250)
    document.addEventListener('visibilitychange', tick)
    window.addEventListener('beforeunload', beforeUnload)
    el.addEventListener('beforeinput', restrict)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', tick)
      window.removeEventListener('beforeunload', beforeUnload)
      el.removeEventListener('beforeinput', restrict)
    }
  }, [])

  function commit(el) {
    tick()
    if (done.current) return
    if (!permitsEdit(committed.current, el.value, preset.backspaceMode)) {
      el.value = committed.current
      setWarning('Editing is restricted by this preset.')
      return
    }
    if (!deadline.current && el.value) {
      deadline.current = Date.now() + preset.durationSec * 1000
      onStart?.()
    }
    committed.current = el.value
    setText(el.value)
    setWarning('')
  }

  function block(event) {
    event.preventDefault()
    setWarning('Enter the passage manually.')
  }

  return <section className="panel bg-white overflow-hidden">
    <div className="flex flex-wrap items-center justify-between gap-4 bg-[#dfd6ff] border-b-2 p-5 sm:px-8">
      <div>
        <h1 className="text-2xl font-bold">{preset.name}</h1>
        <div className="mt-2">Practice targets · {preset.minWpm} WPM · {preset.minAccuracy}% accuracy</div>
      </div>
      <div role="timer" aria-label="Time remaining" className="rounded-xl border-2 bg-white px-4 py-2 text-3xl tabular-nums font-bold">{clock(remaining)}</div>
    </div>
    <div className="p-5 sm:p-8">
      <div className="mb-4 font-bold">{preset.language === 'or' ? 'Odia' : 'English'} · Backspace: {rules[preset.backspaceMode]}</div>
      <Passage passage={reference} index={index} highlight={preset.highlightCurrentWord} language={preset.language} />
      <label className="mt-5 mb-2 block font-bold" htmlFor="attempt">Your typing</label>
      <textarea id="attempt" ref={input} lang={preset.language} rows={5} className="text-lg" spellCheck={false}
        autoCorrect="off" autoCapitalize="off" autoComplete="off" aria-describedby="instructions"
        onPaste={block} onDrop={block} onCut={block}
        onCompositionStart={() => { composing.current = true }}
        onCompositionEnd={event => { composing.current = false; commit(event.currentTarget) }}
        onInput={event => { if (!composing.current && !event.nativeEvent.isComposing) commit(event.currentTarget) }} />
      <p id="instructions">The first character starts the timer. Keep typing until time runs out. The passage repeats if you reach the end.</p>
      <div role="status" className="text-red-800">{warning}</div>
      <div className="mt-4 flex justify-between font-bold">
        <span>Words typed: {words.length}</span><a className="underline" href="#home">Exit test</a>
      </div>
    </div>
  </section>
}
