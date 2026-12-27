import { address, parseCell } from '../workbook/model'

export default function FormulaBar({ anchor, value, begin, editor, select, edit, finish, activeEditor }) {
  const label = address(anchor)
  return <div className="flex items-center gap-2 bg-slate-100 p-2 border-b border-slate-300">
    <input key={label} className="address-box" aria-label="Go to cell" defaultValue={label}
      onFocus={e => e.target.select()} onBlur={e => { e.target.value = label }}
      onKeyDown={e => {
        if (e.key === 'Escape') select(anchor)
        if (e.key !== 'Enter') return
        const [start, end = start, ...rest] = e.target.value.split(':')
        const a = parseCell(start), b = parseCell(end)
        if (a && b && !rest.length) select(a, false, b)
        else {
          e.target.setCustomValidity('Use a cell or range from A1 to IV10000.')
          e.target.reportValidity()
        }
      }} onInput={e => e.target.setCustomValidity('')} />
    {edit && <div className="flex" onPointerDown={e => e.preventDefault()}>
      <button aria-label="Cancel edit" onClick={() => finish(false)}>✕</button>
      <button aria-label="Confirm edit" onClick={() => finish()}>✓</button>
    </div>}
    <span className="font-serif italic text-lg text-emerald-800" aria-hidden="true">fx</span>
    <input {...editor} ref={edit?.source === 'bar' ? activeEditor : null} value={value} className="formula-entry min-w-0 flex-1" aria-label="Formula bar"
      spellCheck={false} onFocus={() => begin('bar', value)} />
  </div>
}
