import { fail, finite } from './errors.js'

export const scalar = value => Array.isArray(value) ? value[0][0] : value
export const flat = values => values.flat(2)
export const matrix = value => Array.isArray(value) ? value : [[value]]
export function literal(raw) {
  if (raw == null || raw === '') return null
  if (typeof raw !== 'string') return raw
  if (raw.startsWith("'")) return raw.slice(1)
  if (/^(true|false)$/i.test(raw)) return raw.toUpperCase() === 'TRUE'
  const clean = raw.trim()
  if (/^[+-]?(?:\d+\.?\d*|\.\d+)(e[+-]?\d+)?%?$/i.test(clean)) {
    return clean.endsWith('%') ? Number(clean.slice(0, -1)) / 100 : Number(clean)
  }
  return raw
}

export function num(input) {
  const value = scalar(input)
  if (typeof value === 'string') {
    const parsed = literal(value.replace(/[,₹$]/g, ''))
    if (typeof parsed !== 'number') fail()
    return finite(parsed)
  }
  return finite(Number(value))
}

export const integer = value => Math.trunc(num(value))
export const text = input => {
  const value = scalar(input)
  return typeof value === 'boolean' ? String(value).toUpperCase() : String(value ?? '')
}
export function truth(input) {
  const value = scalar(input)
  if (typeof value !== 'string') return !!value
  if (/^(true|false)$/i.test(value)) return value.toUpperCase() === 'TRUE'
  fail()
}

export function compare(a, b) {
  a = scalar(a)
  b = scalar(b)
  if (a === null) a = typeof b === 'string' ? '' : 0
  if (b === null) b = typeof a === 'string' ? '' : 0
  if (typeof a !== typeof b) {
    const rank = { number: 0, string: 1, boolean: 2 }
    return rank[typeof a] - rank[typeof b]
  }
  if (typeof a === 'string') return a.toUpperCase().localeCompare(b.toUpperCase(), 'en')
  return a === b ? 0 : a < b ? -1 : 1
}

export function binary(op, a, b) {
  if (op === '&') return text(a) + text(b)
  if (['=', '<>', '>', '<', '>=', '<='].includes(op)) {
    const order = compare(a, b)
    return { '=': order === 0, '<>': order !== 0, '<': order < 0, '>': order > 0,
      '<=': order <= 0, '>=': order >= 0 }[op]
  }
  const x = num(a), y = num(b)
  switch (op) {
    case '+': return x + y
    case '-': return x - y
    case '*': return x * y
    case '/': return y ? x / y : fail('#DIV/0!')
    case '^': return x === 0 && y < 0 ? fail('#DIV/0!') : x ** y
    default: fail()
  }
}
