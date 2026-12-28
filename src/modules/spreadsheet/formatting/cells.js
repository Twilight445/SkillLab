import { move } from '../workbook/model.js'
import { literal } from '../engine/evaluator/coercion.js'

const formats = {
  Number: new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
  Currency: new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }),
  Percentage: new Intl.NumberFormat('en-IN', { style: 'percent', maximumFractionDigits: 2 }),
}

export const styleAt = (sheet, r, c) => sheet.styles?.[r]?.[c] ?? {}
export const contains = (range, r, c) => r >= range.top && r <= range.bottom && c >= range.left && c <= range.right
export const mergedAt = (sheet, r, c) => sheet.merges?.find(box => contains(box, r, c))
export const intersects = (a,b) => a.top <= b.bottom && a.bottom >= b.top && a.left <= b.right && a.right >= b.left

export function display(raw, computed, show, format) {
  if (show && raw.startsWith('=')) return raw
  const value = raw.startsWith('=') ? computed : literal(raw)
  if (value === undefined) return '…'
  if (typeof value === 'number' && Object.hasOwn(formats, format)) return formats[format].format(value)
  if (!raw.startsWith('=')) return raw
  if (typeof value === 'boolean') return String(value).toUpperCase()
  return typeof value === 'number' ? String(Number(value.toPrecision(12))) : String(value ?? '')
}

export function cellStyle(style, numeric, zoom) {
  return {
    fontWeight: style.bold ? 700 : undefined,
    fontStyle: style.italic ? 'italic' : undefined,
    textDecoration: style.underline ? 'underline' : undefined,
    fontSize: style.size && style.size * zoom,
    fontFamily: style.font,
    color: style.color,
    backgroundColor: style.fill,
    textAlign: style.align || (numeric ? 'right' : 'left'),
    border: style.border ? '1px solid #45534e' : undefined,
  }
}

export function step(sheet, base, dr, dc, jump=false) {
  const merged = mergedAt(sheet,base.r,base.c)
  if (merged && !jump) {
    base = { r:dr > 0 ? merged.bottom : merged.top, c:dc > 0 ? merged.right : merged.left }
  }
  const next = move(sheet.rows,base,dr,dc,jump)
  const dest = mergedAt(sheet,next.r,next.c)
  return dest ? { r:dest.top, c:dest.left } : next
}
