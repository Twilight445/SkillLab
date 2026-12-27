import { wildcard } from './wildcard.js'
import { flat, num, integer, binary, scalar, literal } from '../evaluator/coercion.js'
import { fail } from '../evaluator/errors.js'
import { math, numbers } from './math.js'

const sorted = args => numbers(args).sort((x,y) => x-y)
function rank(x, range, order=0) {
  const list = numbers([range])
  if (!list.includes(num(x))) fail('#N/A')
  return 1 + list.filter(v => num(order) ? v < num(x) : v > num(x)).length
}
function kth(range,k,largest) {
  const list = sorted([range])
  const i = integer(k)
  if (i < 1 || i > list.length) fail('#NUM!')
  return list[largest ? list.length-i : i-1]
}

function criteria(arg) {
  const value = scalar(arg)
  if (typeof value !== 'string') return x => binary('=',x,value)
  const [, op = '=', raw] = /^(<>|>=|<=|=|<|>)?([\s\S]*)$/.exec(value)
  if (!raw) return x => (x == null || x === '') === (op === '=')
  if (['=', '<>'].includes(op) && /[?*]/.test(raw)) {
    const matches = wildcard(raw)
    return x => (typeof x === 'string' && matches(x)) === (op === '=')
  }
  const test = literal(raw)
  return x => typeof test === 'number' && typeof x === 'string'
    ? op === '<>' : binary(op,x,test)
}

function conditional(kind, target, ...pairs) {
  if (!pairs.length || pairs.length % 2) fail()
  const data = flat([target])
  const tests = []
  for (let i=0; i<pairs.length; i+=2) {
    const list = flat([pairs[i]])
    if (list.length !== data.length) fail()
    const matches = criteria(pairs[i+1])
    tests.push(index => matches(list[index]))
  }
  const selected = data.filter((_,i) => tests.every(test => test(i)))
  return kind === 'count' ? selected.length : kind === 'sum' ? math.SUM([selected]) : stats.AVERAGE([selected])
}

export const stats = {
  AVERAGE: (...args) => {
    const list = numbers(args)
    return list.length ? math.SUM([list])/list.length : fail('#DIV/0!')
  },
  MIN: (...args) => numbers(args).reduce((min,n) => Math.min(min ?? n,n),null) ?? 0,
  MAX: (...args) => numbers(args).reduce((max,n) => Math.max(max ?? n,n),null) ?? 0,
  MEDIAN: (...args) => {
    const list = sorted(args)
    if (!list.length) fail('#NUM!')
    return (list[Math.floor((list.length-1)/2)] + list[Math.floor(list.length/2)])/2
  },
  MODE: (...args) => {
    const counts = new Map()
    for (const n of numbers(args)) counts.set(n,(counts.get(n) ?? 0)+1)
    let best = 1, result
    for (const [n,count] of counts) if (count > best) { result = n; best = count }
    return result ?? fail('#N/A')
  },
  LARGE: (a,k) => kth(a,k,true),
  SMALL: (a,k) => kth(a,k,false),
  RANK: rank, 'RANK.EQ': rank,
  COUNT: (...a) => flat(a).filter(x => typeof x === 'number').length,
  COUNTA: (...a) => flat(a).filter(x => x != null).length,
  COUNTBLANK: a => flat([a]).filter(x => x == null || x === '').length,
  COUNTIF: (a,b) => conditional('count',a,a,b),
  COUNTIFS: (...args) => conditional('count',args[0],...args),
  SUMIF: (a,b,c=a) => conditional('sum',c,a,b),
  SUMIFS: (a,...pairs) => conditional('sum',a,...pairs),
  AVERAGEIF: (a,b,c=a) => conditional('average',c,a,b),
  AVERAGEIFS: (a,...pairs) => conditional('average',a,...pairs),
  SUBTOTAL: (code,...args) => {
    const n = integer(code)
    const group = n >= 101 && n <= 111 ? n-100 : n
    const fn = [null,stats.AVERAGE,stats.COUNT,stats.COUNTA,stats.MAX,stats.MIN,math.PRODUCT,
      null,null,math.SUM][group]
    if (fn) return fn(...args)
    if (![7,8,10,11].includes(group)) fail()
    const list = numbers(args)
    const mean = stats.AVERAGE(...args)
    const divisor = list.length - Number(group === 7 || group === 10)
    if (divisor <= 0) fail('#DIV/0!')
    const variance = list.reduce((s,x) => s+(x-mean)**2,0)/divisor
    return group < 9 ? Math.sqrt(variance) : variance
  },
}
