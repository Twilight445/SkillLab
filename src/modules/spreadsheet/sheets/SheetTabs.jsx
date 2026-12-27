import { useEffect, useRef } from 'react'
import { validName } from '../workbook/model'

export default function SheetTabs({ book, sheet, dispatch }) {
  const tab = useRef(null)
  useEffect(() => {
    tab.current.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [book.sheets, sheet.id])
  function rename() {
    const name = window.prompt('Sheet name', sheet.name)?.trim()
    if (name == null || name === sheet.name) return
    if (!validName(book.sheets.filter(item => item !== sheet), name)) {
      window.alert('Choose a unique name of 1–31 characters without slash, backslash, colon, brackets, ? or *.')
      return
    }
    dispatch({ type: 'rename', name })
  }
  return <div className="flex items-center flex-wrap gap-1 bg-slate-100 px-2 border-t border-slate-300">
    <button aria-label="Add sheet" title="Add sheet" onClick={() => dispatch({ type: 'add' })}>＋</button>
    <div className="flex overflow-x-auto flex-1 min-w-32">
      {book.sheets.map(item => <button key={item.id} ref={item === sheet ? tab : null}
        aria-pressed={item === sheet} className="whitespace-nowrap aria-pressed:bg-white aria-pressed:text-emerald-800 aria-pressed:border-b-2"
        onClick={() => dispatch({ type: 'switch', id: item.id })} onDoubleClick={rename}>{item.name}</button>)}
    </div>
    <div className="flex overflow-x-auto">
      <button onClick={rename}>Rename</button>
      <button onClick={() => dispatch({ type: 'duplicate' })}>Duplicate</button>
      <button aria-label="Move sheet left" disabled={book.sheets[0] === sheet}
        onClick={() => dispatch({ type: 'reorder', delta: -1 })}>←</button>
      <button aria-label="Move sheet right" disabled={book.sheets.at(-1) === sheet}
        onClick={() => dispatch({ type: 'reorder', delta: 1 })}>→</button>
      <button disabled={book.sheets.length === 1} onClick={() => {
        if (window.confirm('Delete ' + sheet.name + '?')) dispatch({ type: 'remove' })
      }}>Delete sheet</button>
    </div>
  </div>
}
