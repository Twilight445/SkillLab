import { rewriteSheet } from '../engine/parser/references.js'
export const ROWS = 10000
export const COLS = 256
export const origin = { r: 0, c: 0 }

export function column(index) {
  let label = ''
  for (let n = index + 1; n; n = Math.floor((n - 1) / 26)) {
    label = String.fromCharCode(65 + (n - 1) % 26) + label
  }
  return label
}

export const address = ({ r, c }) => column(c) + (r + 1)

export function parseCell(text) {
  const match = /^([A-Z]{1,2})([1-9]\d{0,4})$/.exec(text.trim().toUpperCase())
  if (!match) return null
  const c = [...match[1]].reduce((n, letter) => n * 26 + letter.charCodeAt(0) - 64, 0) - 1
  const r = Number(match[2]) - 1
  return r < ROWS && c < COLS ? { r, c } : null
}

export function bounds(a, b) {
  return { top: Math.min(a.r, b.r), bottom: Math.max(a.r, b.r),
    left: Math.min(a.c, b.c), right: Math.max(a.c, b.c) }
}

export const read = (rows, { r, c }) => rows[r]?.[c] ?? ''

export function move(rows, point, dr, dc, jump) {
  const valid = ({ r, c }) => r >= 0 && c >= 0 && r < ROWS && c < COLS
  const step = ({ r, c }) => ({ r: r + dr, c: c + dc })
  let next = step(point)
  if (!valid(next)) return point
  if (!jump) return next
  const contiguous = read(rows, point) && read(rows, next)
  while (valid(step(next))) {
    if (contiguous ? !read(rows, step(next)) : read(rows, next)) break
    next = step(next)
  }
  return next
}

export function createBook() {
  return { sheets: [{ id: 1, name: 'Sheet1', rows: {} }], current: 1, nextId: 2, past: [], future: [] }
}

const snapshot = ({ sheets, current, nextId }) => ({ sheets, current, nextId })

// Copy only changed rows. Unmodified rows are shared across history entries.
function updateCells(sheet, action) {
  const rows = { ...sheet.rows }
  if (action.type === 'write') {
    const { r, c } = action.point
    if (read(rows, action.point) === action.value) return sheet
    const row = { ...rows[r] }
    if (action.value === '') delete row[c]
    else row[c] = action.value
    if (Object.keys(row).length) rows[r] = row
    else delete rows[r]
  } else {
    const { top, bottom, left, right } = action.range
    let changed = false
    for (const r in rows) {
      if (r < top || r > bottom) continue
      const row = { ...rows[r] }
      for (const c in row) {
        if (c >= left && c <= right) {
          delete row[c]
          changed = true
        }
      }
      if (Object.keys(row).length) rows[r] = row
      else delete rows[r]
    }
    if (!changed) return sheet
  }
  return { ...sheet, rows }
}

export function validName(sheets, name) {
  return !!name && name.length <= 31 && !/[\\/?*:[\]]/.test(name)
    && !sheets.some(sheet => sheet.name.toLowerCase() === name.toLowerCase())
}

export function reduceBook(book, action) {
  const { past, future } = book
  if (action.type === 'undo') return past.length
    ? { ...past.at(-1), past: past.slice(0, -1), future: [...future, snapshot(book)] } : book
  if (action.type === 'redo') return future.length
    ? { ...future.at(-1), future: future.slice(0, -1), past: [...past, snapshot(book)] } : book
  let { current, nextId } = book
  const sheets = book.sheets.slice()
  const index = sheets.findIndex(sheet => sheet.id === current)
  const sheet = sheets[index]
  switch (action.type) {
    case 'batch':
      return { ...book, sheets:action.sheets, past:[...past.slice(-79),snapshot(book)], future:[] }
    case 'switch':
      return sheets.some(item => item.id === action.id) ? { ...book, current: action.id } : book
    case 'write':
    case 'clear':
      sheets[index] = updateCells(sheet, action)
      if (sheets[index] === sheet) return book
      break
    case 'add':
    case 'duplicate': {
      while (!validName(sheets, 'Sheet' + nextId)) nextId++
      current = nextId++
      sheets.splice(index + 1, 0, { ...(action.type === 'duplicate' ? sheet : {}), id: current, name: 'Sheet' + current,
        rows: action.type === 'duplicate' ? sheet.rows : {} })
      break
    }
    case 'rename':
      if (!validName(sheets.filter(item => item.id !== current), action.name)) return book
      sheets[index] = { ...sheet, name: action.name }
      break
    case 'remove':
      if (sheets.length === 1) return book
      sheets.splice(index, 1)
      current = sheets[Math.min(index, sheets.length - 1)].id
      break
    case 'reorder': {
      const to = index + action.delta
      if (to < 0 || to >= sheets.length) return book
      sheets.splice(index, 1)
      sheets.splice(to, 0, sheet)
      break
    }
    default: return book
  }
  if (action.type === 'rename' || action.type === 'remove') {
    for (const [i, item] of sheets.entries()) {
      const rows = rewriteSheet(item.rows, sheet.name, action.name)
      if (rows !== item.rows) sheets[i] = { ...item, rows }
    }
  }
  return { current, nextId, sheets, past: [...past.slice(-79), snapshot(book)], future: [] }
}
