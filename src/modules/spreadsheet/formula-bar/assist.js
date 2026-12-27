import { registry } from '../engine/functions/registry.js'
import { references } from '../engine/parser/references.js'
import { literal } from '../engine/evaluator/coercion.js'
import { address, bounds, read } from '../workbook/model.js'

const palette = ['#2563eb','#c2410c','#7e22ce','#047857']
export function highlights(text, sheet) {
  if (!text.startsWith('=')) return []
  const refs = references(text)
  const ranges = []
  for (let i=0; i<refs.length; i++) {
    const first = refs[i], next = refs[i+1]
    const last = next && text.slice(first.end,next.start).trim() === ':' ? refs[++i] : first
    if (!first.point || !last.point || (first.sheet && first.sheet.toLowerCase() !== sheet.toLowerCase())) continue
    ranges.push({ ...bounds(first.point,last.point), color: palette[ranges.length%palette.length] })
  }
  return ranges
}

export function assist(text, caret) {
  if (!text.startsWith('=')) return {}
  const before = text.slice(0,caret)
  const prefix = /(?:^|[=,(+\-*/^&<> ])([a-z][a-z.]*)$/i.exec(before)?.[1]?.toUpperCase()
  const stack = []
  for (const match of before.matchAll(/"(?:[^"]|"")*"|([a-z.]+)?\s*\(|\)/gi)) {
    if (match[0] === ')') stack.pop()
    else if (!match[0].startsWith('"')) stack.push(match[1]?.toUpperCase())
  }
  const options = prefix ? [...registry.keys()].filter(name => name.startsWith(prefix)) : []
  return { options, prefix, hint: registry.get(options[0] ?? stack.at(-1)) }
}

export function autoSum(rows, anchor, range, results) {
  const { top,bottom,left,right } = range
  if (top !== bottom || left !== right) {
    const point = bottom < 9999 ? { r: bottom+1,c:left } : { r:top,c:right+1 }
    if (point.c > 255) return null
    return { point, formula: '=SUM(' + address({ r:top,c:left }) + ':' + address({ r:bottom,c:right }) + ')' }
  }
  const { r,c } = anchor
  function numeric(point) {
    const raw = read(rows,point)
    return typeof (results?.[point.r]?.[point.c] ?? literal(raw)) === 'number'
  }
  const vertical = numeric({ r:r-1,c })
  const step = p => vertical ? { r:p.r-1,c } : { r,c:p.c-1 }
  const last = step(anchor)
  if (!numeric(last)) return { point: anchor, formula: '=SUM(' }
  let first = last
  while (numeric(step(first))) first = step(first)
  return { point: anchor, formula: '=SUM(' + address(first) + ':' + address(last) + ')' }
}
