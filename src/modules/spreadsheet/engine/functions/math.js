import { num, integer, flat } from '../evaluator/coercion.js'
import { fail } from '../evaluator/errors.js'

export const numbers = args => args.flatMap(arg => Array.isArray(arg)
  ? arg.flat().filter(x => typeof x === 'number') : [num(arg)])
const sum = list => list.reduce((a,b) => a + b, 0)

function round(value, digits, method) {
  const n = num(value)
  const scale = 10 ** integer(digits)
  const scaled = Number((Math.abs(n) * scale).toPrecision(15))
  return Math.sign(n) * method(scaled) / scale
}

function multiple(value, step, method) {
  const n = num(value), s = num(step)
  if (!s) return method === Math.ceil || !n ? 0 : fail('#DIV/0!')
  if (n > 0 && s < 0) fail('#NUM!')
  return method(n / s) * s
}

export const math = {
  SUM: (...a) => sum(numbers(a)),
  PRODUCT: (...a) => {
    const list = numbers(a)
    return list.length ? list.reduce((x,y) => x*y, 1) : 0
  },
  ABS: x => Math.abs(num(x)),
  MOD: (x,y) => num(y) ? num(x) - num(y) * Math.floor(num(x)/num(y)) : fail('#DIV/0!'),
  POWER: (x,y) => num(x) ** num(y),
  SQRT: x => Math.sqrt(num(x)),
  INT: x => Math.floor(num(x)),
  ROUND: (x,d) => round(x,d,Math.round),
  ROUNDUP: (x,d) => round(x,d,Math.ceil),
  ROUNDDOWN: (x,d) => round(x,d,Math.floor),
  TRUNC: (x,d=0) => round(x,d,Math.floor),
  CEILING: (x,s) => multiple(x,s,Math.ceil),
  FLOOR: (x,s) => multiple(x,s,Math.floor),
  SUMPRODUCT: (...args) => {
    const arrays = args.map(a => flat([a]))
    if (arrays.some(a => a.length !== arrays[0].length)) fail()
    return sum(arrays[0].map((_,i) => arrays.reduce((v,a) => v * (typeof a[i] === 'number' ? a[i] : 0), 1)))
  },
}
