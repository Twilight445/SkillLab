import { references } from '../engine/parser/references.js'
import { ROWS, COLS, column } from './model.js'

function shift(index, at, delta) {
  if (index < at) return index
  if (index === at && delta < 0) return null
  return index + delta
}

// Structural changes move locked references too. Keep range endpoints inside
// the surviving range when its first or last row or column is removed.
function adjust(raw, local, target, axis, at, delta) {
  if (!raw.startsWith('=')) return raw
  const refs = references(raw)
  const limit = axis === 'r' ? ROWS : COLS
  const edits = []
  for (let i=0; i<refs.length; i++) {
    const a = refs[i], next = refs[i+1]
    const b = next && raw.slice(a.end,next.start).trim() === ':' ? refs[++i] : a
    if (!a.point || !b.point || (a.sheet ?? local).toLowerCase() !== target.toLowerCase()) continue
    const x = a.point[axis], y = b.point[axis]
    function render(ref, index, other) {
      let moved = shift(index,at,delta)
      if (moved === null && index !== other) moved = other > index ? at : at-1
      if (moved === null || moved >= limit) return null
      const r = axis === 'r' ? moved : ref.point.r
      const c = axis === 'c' ? moved : ref.point.c
      return ref.prefix + ref.colLock + column(c) + ref.rowLock + (r+1)
    }
    const first = render(a,x,y), last = render(b,y,x)
    const value = !first || !last ? '#REF!' : a === b ? first : first + ':' + last
    edits.push({ start:a.start, end:b.end, value })
  }
  for (const edit of edits.reverse()) raw = raw.slice(0,edit.start) + edit.value + raw.slice(edit.end)
  return raw
}

export function restructure(sheets, current, axis, at, delta) {
  const target = sheets.find(s => s.id === current)
  const vertical = axis === 'r'
  const limit = vertical ? ROWS : COLS
  const start = vertical ? 'top' : 'left', end = vertical ? 'bottom' : 'right'
  const merges = (target.merges ?? []).map(m => {
    if (m[end] < at) return m
    if (m[start] < at || (m[start] === at && delta < 0)) throw Error('Unmerge cells crossing the change first.')
    if (m[end]+delta >= limit) throw Error('No space at the sheet edge.')
    return { ...m, [start]:m[start]+delta, [end]:m[end]+delta }
  })
  function remap(source,sheet,formulas) {
    const result = {}
    for (const row in source) for (const col in source[row]) {
      const r = sheet === target && vertical ? shift(+row,at,delta) : +row
      const c = sheet === target && !vertical ? shift(+col,at,delta) : +col
      if (r === null || c === null) continue
      if (r >= ROWS || c >= COLS) throw Error('Inserting here would discard cells at the sheet edge.')
      const value = source[row][col]
      const dest = result[r] ??= {}
      dest[c] = formulas ? adjust(value,sheet.name,target.name,axis,at,delta) : value
    }
    return result
  }
  return sheets.map(sheet => ({
    ...sheet, rows:remap(sheet.rows,sheet,true),
    ...(sheet === target && { merges, styles:remap(sheet.styles ?? {},sheet,false) }),
  }))
}
