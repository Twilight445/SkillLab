import SSF from 'ssf'
import { text, scalar, flat, integer, num, truth } from '../evaluator/coercion.js'
import { fail } from '../evaluator/errors.js'

function positive(val,min=0) {
  const n = integer(val)
  return n < min ? fail() : n
}
function find(needle,source,start=1) {
  const offset = positive(start,1)-1
  const index = text(source).indexOf(text(needle),offset)
  return index < 0 ? fail() : index+1
}
const concat = (...args) => flat(args).map(text).join('')

export const strings = {
  LEFT: (s,n=1) => text(s).slice(0,positive(n)),
  RIGHT: (s,n=1) => text(s).slice(Math.max(0,text(s).length-positive(n))),
  MID: (s,start,n) => text(s).slice(positive(start,1)-1).slice(0,positive(n)),
  LEN: s => text(s).length,
  TRIM: s => text(s).trim().replace(/ +/g,' '),
  UPPER: s => text(s).toUpperCase(),
  LOWER: s => text(s).toLowerCase(),
  PROPER: s => text(s).toLowerCase().replace(/(^|[^\p{L}\p{M}])\p{L}/gu,x => x.toUpperCase()),
  CONCAT: concat, CONCATENATE: concat,
  TEXTJOIN: (sep,ignore,...args) => flat(args).map(text).filter(x => !truth(ignore) || x !== '').join(text(sep)),
  SUBSTITUTE: (s,old,next,n) => {
    if (!text(old)) return text(s)
    const which = n === undefined ? 0 : positive(n,1)
    let count = 0
    return text(s).replaceAll(text(old), match => !which || ++count === which ? text(next) : match)
  },
  REPLACE: (s,start,n,next) => {
    const offset = positive(start,1)-1
    return text(s).slice(0,offset)+text(next)+text(s).slice(offset+positive(n))
  },
  FIND: find,
  SEARCH: (needle,s,start) => find(text(needle).toLowerCase(),text(s).toLowerCase(),start),
  EXACT: (x,y) => text(x) === text(y),
  VALUE: num,
  TEXT: (value,format) => {
    if (typeof scalar(value) === 'string') return text(value)
    try { return SSF.format(text(format),num(value)) }
    catch { fail() }
  },
}
