import { useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState } from 'react'
import { address, bounds, createBook, move, origin, read, reduceBook } from './workbook/model'
import FormulaBar from './formula-bar/FormulaBar'
import Grid from './grid/Grid'
import SheetTabs from './sheets/SheetTabs'
import './workbook.css'

const initial = { anchor: origin, end: origin, reveal: origin }

function statistics(rows, range) {
  let count = 0, sum = 0, numbers = 0
  for (const r in rows) {
    if (r < range.top || r > range.bottom) continue
    for (const c in rows[r]) {
      if (c < range.left || c > range.right) continue
      const value = rows[r][c]
      count++
      if (value.trim() && Number.isFinite(Number(value))) {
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
  const stats = useMemo(() => statistics(rows, range), [rows, range])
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
    grid.current.focus({ preventScroll: true })
    setPositions(old => ({ ...old, [id]: {
      anchor: extend ? anchor : point, end: last, reveal: showFirst ? point : last,
    } }))
  }

  function begin(source, text = value) {
    setEdit({ source, text })
  }

  function finish(save = true) {
    if (edit && save) dispatch({ type: 'write', point: anchor, value: edit.text })
    setEdit(null)
  }

  const editor = {
    value: edit?.text ?? value,
    onChange: e => begin(edit.source, e.target.value),
    onBlur: () => finish(),
    onKeyDown(e) {
      if (e.nativeEvent.isComposing || !['Escape', 'Enter', 'Tab'].includes(e.key)) return
      e.preventDefault()
      const direction = e.shiftKey ? -1 : 1
      finish(e.key !== 'Escape')
      const point = e.key === 'Escape' ? anchor : e.key === 'Enter'
        ? move(rows, anchor, direction, 0) : move(rows, anchor, 0, direction)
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
    if (e.target.tagName === 'INPUT' || !(e.ctrlKey || e.metaKey)) return
    const key = e.key.toLowerCase()
    if (key !== 'z' && key !== 'y') return
    e.preventDefault()
    command({ type: key === 'y' || e.shiftKey ? 'redo' : 'undo' })
  }

  return <main className="workbook" onKeyDown={shortcut}>
    <div className="flex items-center justify-between gap-3 bg-emerald-900 px-4 py-3 text-white">
      <a className="font-bold hover:underline" href="#home">← Practice</a>
      <h1 className="text-base font-bold">Workbook 1</h1>
      <button onClick={() => help.current.showModal()}>Help</button>
    </div>
    <div className="flex flex-wrap gap-1 px-2 items-center py-1">
      <button disabled={!book.past.length} onClick={() => command({ type: 'undo' })}>↶ Undo</button>
      <button disabled={!book.future.length} onClick={() => command({ type: 'redo' })}>↷ Redo</button>
      <button onClick={() => command({ type: 'clear', range })}>Clear contents</button>
      <span className="ml-auto px-2 text-xs text-slate-600">Session only · Formulas shown as text</span>
    </div>
    <FormulaBar {...{ anchor, begin, editor, select }} value={editor.value} />
    <Grid {...{ grid, rows, anchor, reveal, range, end, select, begin, edit, editor, dispatch }} zoom={zoom / 100} />
    <SheetTabs book={book} sheet={sheet} dispatch={command} />
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 px-3 py-1.5 text-xs bg-emerald-950 text-white">
      <span>{edit ? 'Editing' : 'Ready'} · {address(anchor)}{address(end) !== address(anchor) && ':' + address(end)}</span>
      <span className="ml-auto">Count: {stats.count}</span><span>Sum: {stats.sum}</span><span>Average: {stats.average}</span>
      <select aria-label="Zoom" className="bg-emerald-950" value={zoom} onChange={e => setZoom(Number(e.target.value))}>
        {[50, 75, 90, 100, 125, 150, 200].map(n => <option key={n} value={n}>{n}%</option>)}
      </select>
    </div>
    <dialog ref={help} aria-label="Workbook help">
      <h2>Workbook practice</h2>
      <p>Click a cell and type to replace it. Double-click or press F2 to edit. Enter moves down, Tab moves right and Escape cancels an edit.</p>
      <p>Drag or hold Shift with the arrow keys to select a range. Use Ctrl with arrows to jump across data. Type a cell or range like A1:C8 into the address box and press Enter.</p>
      <p>Use Ctrl+Z to undo and Ctrl+Y to redo. This practice workbook clears when you leave. Formulas are stored as text without calculation.</p>
      <form method="dialog"><button className="action">Got it</button></form>
    </dialog>
  </main>
}
