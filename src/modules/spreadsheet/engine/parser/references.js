import { column, COLS, ROWS, parseCell } from '../../workbook/model.js'

const pattern = /"(?:""|[^"])*(?:"|$)|(?<![\w.$])(?:(?:'((?:[^']|'')+)'|([\p{L}_][\p{L}\d_.]*))!)?(\$?)([A-Z]{1,3})(\$?)([1-9]\d*)(?![\w.(])/giu

export function references(text) {
  const refs = []
  for (const match of text.matchAll(pattern)) {
    if (match[0].startsWith('"')) continue
    const [raw, quoted, name, colLock, letters, rowLock, digits] = match
    const cell = colLock + letters + rowLock + digits
    refs.push({
      start: match.index, end: match.index + raw.length, cell, colLock, rowLock,
      sheet: quoted?.replaceAll("''", "'") ?? name, prefix: raw.slice(0, -cell.length),
      point: parseCell(letters + digits),
    })
  }
  return refs
}

function transform(text, change) {
  let result = text
  for (const ref of references(text).reverse()) {
    const value = change(ref)
    if (value != null) result = result.slice(0, ref.start) + value + result.slice(ref.end)
  }
  return result
}

export function translateFormula({ formula, rowOffset = 0, columnOffset = 0 }) {
  return transform(formula, ref => {
    if (!ref.point) return '#REF!'
    const c = ref.point.c + (ref.colLock ? 0 : columnOffset)
    const r = ref.point.r + (ref.rowLock ? 0 : rowOffset)
    if (c < 0 || r < 0 || c >= COLS || r >= ROWS) return '#REF!'
    return ref.prefix + ref.colLock + column(c) + ref.rowLock + (r + 1)
  })
}

export function rewriteSheet(rows, from, to) {
  let updated = rows
  for (const r in rows) for (const c in rows[r]) {
    const raw = rows[r][c]
    if (!raw.startsWith('=')) continue
    const value = transform(raw, ref => {
      if (ref.sheet?.toLowerCase() !== from.toLowerCase()) return
      return to ? "'" + to.replaceAll("'", "''") + "'!" + ref.cell : '#REF!'
    })
    if (value !== raw) {
      if (updated === rows) updated = { ...rows }
      if (updated[r] === rows[r]) updated[r] = { ...rows[r] }
      updated[r][c] = value
    }
  }
  return updated
}

export function toggleLock(text, caret) {
  const ref = references(text).find(item => item.start <= caret && item.end >= caret)
  if (!ref?.point) return
  const { c, r } = ref.point
  const lockColumn = !ref.colLock
  const next = ref.prefix + (lockColumn ? '$' : '') + column(c) + ((ref.colLock === ref.rowLock) ? '$' : '') + (r + 1)
  return { text: text.slice(0, ref.start) + next + text.slice(ref.end), caret: ref.start + next.length }
}
