import { tokenize } from './tokenizer.js'
import { fail } from '../evaluator/errors.js'

const precedence = { '=': 1, '<>': 1, '>': 1, '<': 1, '<=': 1, '>=': 1,
  '&': 2, '+': 3, '-': 3, '*': 4, '/': 4, '^': 5, '%': 6 }

export function parseFormula(formula) {
  const tokens = tokenize(formula)
  let i = 0
  function take(symbol) {
    if (tokens[i] !== symbol) return false
    i++
    return true
  }
  function atom(depth) {
    const first = tokens[i++] ?? fail()
    if (first.cell) {
      const last = take(':') ? tokens[i++] : first
      if (!last?.cell) fail()
      return { kind: 'ref', first, last }
    }
    if (typeof first === 'object') return first
    if (first.startsWith('#')) {
      if (take(':')) i++
      return { error: first }
    }
    if (first === '(') {
      const inner = expression(1, depth + 1)
      if (!take(')')) fail()
      return inner
    }
    if (first === '+' || first === '-') return { op: first, right: expression(7, depth + 1) }
    if (!/^[A-Z_]/.test(first)) fail()
    if (!take('(')) {
      if (['TRUE','FALSE'].includes(first)) return { value: first === 'TRUE' }
      return { error: '#NAME?' }
    }
    const args = []
    if (!take(')')) {
      do {
        args.push([',', ')'].includes(tokens[i]) ? { value: null } : expression(1, depth + 1))
      } while (take(','))
      if (!take(')')) fail()
    }
    return { name: first, args }
  }

  function expression(min, depth) {
    if (depth > 100) fail('#NUM!')
    let node = atom(depth)
    while (precedence[tokens[i]] >= min) {
      const op = tokens[i++]
      node = op === '%' ? { op, right: node }
        : { op, left: node, right: expression(precedence[op] + 1, depth + 1) }
    }
    return node
  }
  const result = expression(1, 0)
  if (i !== tokens.length) fail()
  return result
}
