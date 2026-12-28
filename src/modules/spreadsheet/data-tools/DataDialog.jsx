import { useEffect, useRef, useState } from 'react'
import { column, address } from '../workbook/model'
import { changeRange } from '../clipboard/range'
import { display } from '../formatting/cells'
import { processRange } from './operations'

export default function DataDialog({ mode, range, sheet, results, apply, close }) {
  const dialog = useRef(null)
  useEffect(() => { dialog.current.showModal() }, [])
  const [error,setError] = useState('')
  const [filtered,setFiltered] = useState(null)
  const [header,setHeader] = useState(range.bottom > range.top)
  const validation = mode === 'Data validation'
  const property = validation ? 'validation' : mode === 'Conditional formatting' ? 'condition' : null
  const [op,setOp] = useState(validation ? 'list' : mode === 'Filter' ? 'contains' : 'above')
  const { top,left,bottom,right } = range
  const columns = Array.from({ length:right-left+1 },(_,i) => i+left)
  function execute(fn) {
    try {
      setError('')
      const output = fn()
      if (mode === 'Filter') setFiltered(output)
      else { dialog.current.close(); apply(output); close() }
    } catch (e) { setError(e.message) }
  }
  function submit(event) {
    event.preventDefault()
    const { key,direction,target,color } = Object.fromEntries(new FormData(event.currentTarget))
    execute(() => {
      const rule = { op,target:target?.trim(),color }
      if (target !== undefined && !rule.target) throw Error('Enter a comparison value.')
      if (property) return changeRange(sheet,range,{ patch:{ [property]:rule } })
      return processRange(sheet,range,results,{ mode,header,key:+key,direction:+direction,rule })
    })
  }
  return <dialog ref={dialog} aria-label={mode} className="data-dialog" onCancel={close}>
    <h2>{mode} · {address({r:top,c:left})}:{address({r:bottom,c:right})}</h2>
    <form onSubmit={submit} onChange={() => { setFiltered(null); setError('') }}>
      {!property && <label><input type="checkbox" checked={header} onChange={e => setHeader(e.target.checked)} /> First row contains headers</label>}
      {['Sort','Filter'].includes(mode) && <label>Column
        <select name="key">{columns.map((c,i) => <option key={c} value={i}>{column(c)} {header && sheet.rows[top]?.[c]}</option>)}</select>
      </label>}
      {mode === 'Sort' && <label>Order<select name="direction"><option value="1">Ascending</option><option value="-1">Descending</option></select></label>}
      {mode === 'Remove duplicates' && <p>Keep the first copy of each row. Only cells inside the selection will move.</p>}
      {(property || mode === 'Filter') && <>
        <label>Condition<select value={op} onChange={e => setOp(e.target.value)}>
          {validation ? <option value="list">One of</option> : <>
            <option value="contains">Contains</option><option value="equal">Equals</option><option value="blank">Is blank</option>
          </>}
          <option value="above">Greater than</option><option value="below">Less than</option>
        </select></label>
        {op !== 'blank' && <label>{op === 'list' ? 'Allowed values (comma separated)' : 'Value'}
          <input name="target" required type={['above','below'].includes(op) ? 'number' : 'text'} step="any" />
        </label>}
        {validation && <p>Checks new entries and pastes as typed. Leave blank to clear a cell.</p>}
        {property === 'condition' && <label>Highlight<input type="color" name="color" defaultValue="#ffdf88" /></label>}
      </>}
      {error && <p role="alert" className="text-red-800">{error}</p>}
      {filtered && <section><strong>{filtered.length} matching rows · Read only</strong>
        <div className="max-h-64 overflow-auto"><table>
          <thead><tr><th>Row</th>{columns.map(c => <th key={c}>{(header && sheet.rows[top]?.[c]) || column(c)}</th>)}</tr></thead>
          <tbody>{filtered.map(row => <tr key={row[0].r}><th>{row[0].r+1}</th>
            {row.map(({r,c,raw,style}) => <td key={c}>{String(display(raw,results?.[r]?.[c],false,style.format))}</td>)}</tr>)}</tbody>
        </table></div></section>}
      <footer>
        {property && <button type="button" onClick={() => execute(() => changeRange(sheet,range,{patch:{[property]:null}}))}>Clear rule</button>}
        <button type="button" onClick={() => { dialog.current.close(); close() }}>Close</button>
        <button className="action">{mode === 'Filter' ? 'Show matches' : 'Apply'}</button>
      </footer>
    </form>
  </dialog>
}
