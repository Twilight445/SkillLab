import { Undo2, Redo2, Sheet, CircleHelp } from 'lucide-react'
import DataDialog from './data-tools/DataDialog'
import { validate } from './data-tools/rules'
import Tools from './ribbon/Tools'
import { useTools } from './ribbon/useTools'
import { mergedAt, step } from './formatting/cells'
import { useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState } from 'react'
import { address, bounds, createBook, origin, read, reduceBook } from './workbook/model'
import FormulaBar from './formula-bar/FormulaBar'
import Grid from './grid/Grid'
import SheetTabs from './sheets/SheetTabs'
import { useCalculation } from './engine/worker/useCalculation'
import { toggleLock } from './engine/parser/references'
import { explanations } from './engine/evaluator/errors'
import { autoSum, assist, highlights } from './formula-bar/assist'
import { registry } from './engine/functions/registry'
import FunctionHelp from './formula-bar/FunctionHelp'
import './workbook.css'

const initial = { anchor: origin, end: origin, reveal: origin }

function statistics(rows, range, results) {
  let count = 0, sum = 0, numbers = 0
  for (const r in rows) {
    if (r < range.top || r > range.bottom) continue
    for (const c in rows[r]) {
      if (c < range.left || c > range.right) continue
      const computed = results?.[r]?.[c]
      const value = computed ?? rows[r][c]
      count++
      if (typeof computed === 'number' || (computed === undefined && value.trim() && Number.isFinite(Number(value)))) {
        sum += Number(value)
        numbers++
      }
    }
  }
  return { count, sum: Number(sum.toPrecision(12)), average: numbers ? Number((sum / numbers).toPrecision(10)) : '—' }
}

export default function SpreadsheetView({ onDirty }) {
  const [book, dispatch] = useReducer(reduceBook, null, createBook)
  const [positions, setPositions] = useState({})
  const [edit, setEdit] = useState(null)
  const [zoom, setZoom] = useState(100)
  const [mode,setMode] = useState(null)
  const [lines,setLines] = useState(true)
  const grid = useRef(null)
  const help = useRef(null)
  const returnFocus = useRef(false)
  useLayoutEffect(() => {
    if (!edit && returnFocus.current) {
      returnFocus.current = false
      grid.current?.focus({ preventScroll: true })
    }
  }, [edit])
  const sheet = book.sheets.find(item => item.id === book.current)
  const { rows, id } = sheet
  const { anchor, end, reveal } = positions[id] ?? initial
  const range = useMemo(() => bounds(anchor, end), [anchor, end])
  const tools = useTools({ sheet, book, anchor, range, command, select })
  const calculation = useCalculation(book.sheets)
  const results = calculation.results[id]
  const stats = useMemo(() => statistics(rows, range, results), [rows, range, results])
  const [show, setShow] = useState(false)
  const [choice, setChoice] = useState(0)
  const [caret, setCaret] = useState(0)
  const insertion = useRef(null)
  const picking = useRef(null)
  const activeEditor = useRef(null)
  const suggestions = assist(edit?.text ?? '', caret)
  const options = suggestions.options ?? []
  if (options[choice]) suggestions.hint = registry.get(options[choice])
  const colors = highlights(edit?.text ?? '', sheet.name)
  const error = calculation.errors[[id,anchor.r,anchor.c].join(':')]
  useLayoutEffect(() => {
    if (insertion.current == null || !activeEditor.current) return
    activeEditor.current.focus({ preventScroll: true })
    activeEditor.current.setSelectionRange(insertion.current, insertion.current)
    insertion.current = null
  }, [edit])
  const value = read(rows, anchor)

  useEffect(() => {
    onDirty?.(!!book.past.length || !!edit)
    if (!book.past.length && !edit) return
    function warn(e) {
      e.preventDefault()
      e.returnValue = true
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [book.past.length, !!edit, onDirty])

  function select(point, extend = false, last = point, showFirst = false) {
    const merged = mergedAt(sheet,point.r,point.c)
    if (merged && !extend) {
      if (last === point) last = { r:merged.top, c:merged.left }
      point = { r:merged.top, c:merged.left }
    }
    grid.current.focus({ preventScroll: true })
    setPositions(old => ({ ...old, [id]: {
      anchor: extend ? anchor : point, end: last, reveal: showFirst ? point : last,
    } }))
  }

  function begin(source, text = value) {
    setChoice(0)
    setCaret(text.length)
    setEdit({ source, text })
  }

  function finish(save = true) {
    if (edit && save) {
      try {
        validate(edit.text,tools.style.validation)
        tools.setNotice('')
        dispatch({ type: 'write', point: anchor, value: edit.text })
      } catch (error) {
        tools.setNotice(address(anchor) + ' · ' + error.message)
        setEdit(null)
        return false
      }
    }
    setEdit(null)
  }

  function replace(text, position) {
    insertion.current = position
    setCaret(position)
    setChoice(0)
    setEdit({ ...edit, text })
  }

  function accept(name) {
    const start = caret - suggestions.prefix.length
    replace(edit.text.slice(0,start) + name + '(' + edit.text.slice(caret), start + name.length + 1)
  }

  function pick(e, point, dragging) {
    if (!edit?.text.startsWith('=') || !activeEditor.current) return false
    if (!dragging) {
      picking.current = null
      const input = activeEditor.current
      const before = edit.text.slice(0,input.selectionStart)
      if (input.selectionStart === input.selectionEnd && !/[=+*/^&<>(,:-]\s*$/.test(before)) return false
      picking.current = { point, before, after: edit.text.slice(input.selectionEnd) }
    }
    if (!picking.current) return false
    e.preventDefault()
    const { point: start, before, after } = picking.current
    const ref = address(start) + (address(start) === address(point) ? '' : ':'+address(point))
    replace(before + ref + after, before.length + ref.length)
    return true
  }

  function sum() {
    const result = autoSum(rows, anchor, range, results)
    if (!result) return
    select(result.point)
    begin('cell', result.formula)
    insertion.current = result.formula.length
  }

  const editor = {
    onSelect: e => setCaret(e.currentTarget.selectionStart),
    value: edit?.text ?? value,
    onChange: e => {
      begin(edit?.source ?? 'bar', e.target.value)
      setCaret(e.target.selectionStart)
    },
    onBlur: e => {
      if (e.relatedTarget?.classList.contains('formula-entry')) return
      finish()
    },
    onKeyDown(e) {
      if (e.nativeEvent.isComposing) return
      if (e.key === 'F4' && edit.text.startsWith('=')) {
        e.preventDefault()
        const locked = toggleLock(edit.text,e.target.selectionStart)
        if (locked) replace(locked.text, locked.caret)
        return
      }
      if (options.length && ['ArrowUp','ArrowDown','Tab'].includes(e.key)) {
        e.preventDefault()
        if (e.key === 'Tab') accept(options[choice] ?? options[0])
        else setChoice((choice + (e.key === 'ArrowUp' ? -1 : 1) + options.length) % options.length)
        return
      }
      if (!['Escape', 'Enter', 'Tab'].includes(e.key)) return
      e.preventDefault()
      const direction = e.shiftKey ? -1 : 1
      if (finish(e.key !== 'Escape') === false) { returnFocus.current = true; return }
      const point = e.key === 'Escape' ? anchor : e.key === 'Enter'
        ? step(sheet, anchor, direction, 0) : step(sheet, anchor, 0, direction)
      // Let React unmount the editor before moving focus to avoid a second blur commit.
      setPositions(old => ({ ...old, [id]: { anchor: point, end: point, reveal: point } }))
      returnFocus.current = true
    },
  }

  function command(action) {
    dispatch(action)
    grid.current.focus({ preventScroll: true })
  }

  function shortcut(e) {
    if (e.target.closest('dialog')) return
    if (!edit && e.altKey && e.key === '=') {
      e.preventDefault()
      sum()
      return
    }
    if (e.target.tagName === 'INPUT' || !(e.ctrlKey || e.metaKey)) return
    const key = e.key.toLowerCase()
    if (e.code === 'Backquote') {
      e.preventDefault()
      setShow(!show)
      return
    }
    if (tools.shortcut(key)) {
      e.preventDefault()
      return
    }
    if (key !== 'z' && key !== 'y') return
    e.preventDefault()
    command({ type: key === 'y' || e.shiftKey ? 'redo' : 'undo' })
  }

  return <main data-lines={lines} className="workbook" onKeyDown={shortcut}>
    <header className="book-title">
      <a href="#home"><Sheet size={19}/> Practice</a>
      <button aria-label="Undo" title="Undo (Ctrl+Z)" disabled={!book.past.length} onClick={() => command({type:'undo'})}><Undo2 size={17}/></button>
      <button aria-label="Redo" title="Redo (Ctrl+Y)" disabled={!book.future.length} onClick={() => command({type:'redo'})}><Redo2 size={17}/></button>
      <h1>Workbook 1</h1>
      <span role="status">Session only · {calculation.failed ? 'Calculation unavailable' : calculation.busy ? 'Calculating…' : 'Auto calculation'}</span>
      <button onClick={() => help.current.showModal()}><CircleHelp size={16}/> Help</button>
    </header>
    <Tools {...tools} {...{ command, sum, show, lines, zoom, setZoom }} open={setMode}
      clear={() => command({type:'clear',range})} busy={calculation.busy || calculation.failed}
      insert={text => { begin('cell',text); insertion.current = text.length }}
      toggleLines={() => setLines(!lines)} toggleShow={() => setShow(!show)} />
    {mode && <DataDialog {...{mode,range,sheet,results}} apply={tools.apply} close={() => { setMode(null); grid.current?.focus({ preventScroll:true }) }}/>}
    {tools.notice && <div role="status" className="px-3 py-1 text-xs bg-amber-50">{tools.notice}</div>}
    <FormulaBar {...{ anchor, begin, editor, select, edit, activeEditor }} value={editor.value}
      finish={save => { returnFocus.current = true; finish(save) }} />
    {edit && <FunctionHelp suggestions={suggestions} accept={accept} selected={choice} />}
    {!edit && error && <div role="alert" className="bg-red-50 text-red-900 px-4 py-2">{error} · {explanations[error]}</div>}
    <Grid sheet={sheet} tools={tools} {...{ grid, rows, anchor, reveal, range, end, select, begin, edit, editor, dispatch, pick, colors, activeEditor, results, show }} zoom={zoom / 100} />
    <SheetTabs book={book} sheet={sheet} dispatch={command} />
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 px-3 py-1.5 text-xs bg-emerald-950 text-white">
      <span>{edit ? 'Editing' : 'Ready'} · {address(anchor)}{address(end) !== address(anchor) && ':' + address(end)}</span>
      <span className="ml-auto">Count: {stats.count}</span><span>Sum: {stats.sum}</span><span>Average: {stats.average}</span>
      <select aria-label="Zoom" className="bg-emerald-950" value={zoom} onChange={e => setZoom(Number(e.target.value))}>
        {[50, 75, 90, 100, 125, 150, 175, 200].map(n => <option key={n} value={n}>{n}%</option>)}
      </select>
    </div>
    <dialog ref={help} aria-label="Workbook help">
      <h2>Workbook practice</h2>
      <p>Click a cell and type to replace it. Double-click or press F2 to edit. Enter moves down, Tab moves right and Escape cancels an edit.</p>
      <p>Drag or hold Shift with the arrow keys to select a range. Use Ctrl with arrows to jump across data. Type a cell or range like A1:C8 into the address box and press Enter.</p>
      <p>Use Ctrl+Z to undo and Ctrl+Y to redo. This practice workbook clears when you leave. Start formulas with = and press Tab to complete a suggested function. Click or drag over cells to insert a reference. F4 changes reference locks. Alt+= starts AutoSum. Ctrl+grave toggles formulas.</p>
      <p>Use Ctrl+B, Ctrl+I and Ctrl+U for text styles. Select a range and press Ctrl+D or Ctrl+R to fill from its first row or column. Drag the green corner down or right to repeat cells. Use the Cells menu to insert or delete the active row or column.</p>
      <p>The Copy and Paste buttons work within the workbook. Ctrl+C and Ctrl+V also transfer tab-separated text. Unmerge before pasting or filling.</p>
      <p>Select the whole table before sorting or removing duplicates. Filter shows matching rows without changing the sheet. Data validation checks new input. Use Home for conditional formatting.</p>
      <form method="dialog"><button className="action">Got it</button></form>
    </dialog>
  </main>
}
