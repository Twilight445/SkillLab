import { copyRange, changeRange } from '../clipboard/range.js'
import { matches } from './rules.js'

const collator = new Intl.Collator('en', { numeric:true, sensitivity:'base' })

function compare(a,b,direction) {
  if (a === '' || b === '') return Number(a === '') - Number(b === '')
  const numbers = [a,b].every(x => String(x).trim() && Number.isFinite(Number(x)))
  return direction * (numbers ? Number(a)-Number(b) : collator.compare(a,b))
}

export function processRange(sheet, range, results, { mode, header, key, direction, rule }) {
  const rows = copyRange(sheet,range)
  const value = cell => results?.[cell.r]?.[cell.c] ?? cell.raw
  const body = rows.slice(header ? 1 : 0)
  if (!body.length) throw Error('Include data below the header or turn off headers.')
  if (mode === 'Filter') {
    return body.filter(row => matches(value(row[key]),rule))
  }
  if (mode === 'Sort') {
    body.sort((a,b) => compare(value(a[key]),value(b[key]),direction))
  } else if (mode === 'Remove duplicates') {
    const seen = new Set()
    let count = 0
    for (const row of body) {
      const signature = JSON.stringify(row.map(cell => String(value(cell)).toLowerCase()))
      if (!seen.has(signature)) body[count++] = row
      seen.add(signature)
    }
    if (count === body.length) throw Error('No duplicate rows found.')
    while (count < body.length) body[count++] = [{ raw:'', style:{} }]
  } else throw Error('Unknown data operation.')
  return changeRange(sheet,{ ...range,top:range.top+Number(header) },{ cells:body, moving:true })
}
