import { parseFormula } from '../parser/parser.js'
import { evaluate } from '../evaluator/evaluate.js'
import { FormulaError, fail } from '../evaluator/errors.js'
import { literal } from '../evaluator/coercion.js'
import { graph } from './graph.js'

const keyOf = (id,r,c) => id + ':' + r + ':' + c
class Pending {
  constructor(...keys) { this.keys = keys }
}

export function createCalculator() {
  let edges = graph(), names = new Map(), cells = new Map(), time
  const values = new Map(), parsed = new Map()
  function calculate({ workbook, timestamp = Date.now() }) {
    const nextNames = new Map(workbook.sheets.map(s => [s.name.toLowerCase(),s.id]))
    const next = new Map(), changes = new Set()
    for (const { id,rows } of workbook.sheets) {
      for (const r in rows) for (const c in rows[r]) {
        const raw = rows[r][c]
        const key = keyOf(id,r,c)
        next.set(key,{ id, raw, point: { r:+r,c:+c } })
        if (cells.get(key)?.raw !== raw || (time !== timestamp && /(?:TODAY|NOW)\s*\(/i.test(raw))) changes.add(key)
      }
    }
    for (const key of cells.keys()) if (!next.has(key)) changes.add(key)
    // A range records one dependency per row of blank cells instead of
    // retaining potentially millions of individual empty coordinates.
    for (const key of changes) {
      if (!cells.has(key) && next.has(key)) changes.add(key.slice(0,key.lastIndexOf(':')) + ':blank')
    }
    if (names.size !== nextNames.size || [...names].some(([name,id]) => nextNames.get(name) !== id)) {
      edges = graph()
      values.clear()
    } else {
      for (const key of edges.invalidate(changes)) values.delete(key)
    }
    cells = next
    names = nextNames
    time = timestamp
    const results = {}, errors = {}
    const stack = [], active = new Set()
    let evaluated = 0
    // Suspend a formula when it needs a formula that has not yet been calculated.
    // This avoids recursive calls down long chains and respects lazy IF branches.
    for (const [initial,cell] of cells) {
      if (!cell.raw.startsWith('=')) continue
      stack.push(initial)
      while (stack.length) {
        const key = stack.at(-1)
        if (!values.has(key)) {
          const { raw,id,point } = cells.get(key)
          active.add(key)
          try {
            if (!parsed.has(raw)) {
              if (parsed.size >= 12000) parsed.clear()
              parsed.set(raw,parseFormula(raw))
            }
            const result = evaluate(parsed.get(raw),{
              id,point,timestamp,
              sheetId: name => names.get(name.toLowerCase()),
              prepareRange(sheet,top,bottom,left,right) {
                // Schedule unresolved formula siblings together. Restarting an
                // aggregate once per input would make large totals quadratic.
                const waiting = []
                for (let r=top;r<=bottom;r++) for (let c=left;c<=right;c++) {
                  const dep = keyOf(sheet,r,c)
                  if (!active.has(dep) && !values.has(dep) && cells.get(dep)?.raw.startsWith('=')) {
                    waiting.push(dep)
                    if (waiting.length === 10000) throw new Pending(...waiting)
                  }
                }
                if (waiting.length) throw new Pending(...waiting)
              },
              read(sheet,{r,c},range=false) {
                const dep = keyOf(sheet,r,c)
                const other = cells.get(dep)
                edges.link(key,range && !other ? keyOf(sheet,r,'blank') : dep)
                if (!other?.raw.startsWith('=')) return literal(other?.raw)
                if (active.has(dep)) fail('#CIRC!')
                if (!values.has(dep)) throw new Pending(dep)
                const value = values.get(dep)
                if (value instanceof FormulaError) throw value
                return value
              },
            })
            values.set(key,result)
          } catch (error) {
            if (error instanceof Pending) {
              stack.push(...error.keys)
              continue
            }
            values.set(key,error instanceof FormulaError ? error : new FormulaError('#VALUE!'))
          }
          evaluated++
        }
        active.delete(key)
        stack.pop()
      }
      const value = values.get(initial)
      const { id,point:{r,c} } = cell
      const row = ((results[id] ??= {})[r] ??= {})
      if (value instanceof FormulaError) errors[initial] = value.message
      row[c] = value instanceof FormulaError ? value.message : value
    }
    return { results, errors, evaluated }
  }
  return calculate
}
