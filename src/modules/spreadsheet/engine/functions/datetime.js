import { fail } from '../evaluator/errors.js'
import { flat, integer, num, scalar, text } from '../evaluator/coercion.js'

const day = 86400000
const epoch = Date.UTC(1899,11,31)
function serial(ms) {
  const n = (ms-epoch)/day
  return n >= 60 ? n+1 : n
}
function date(y,m,d) {
  if (y < 0) fail('#NUM!')
  const n = serial(Date.UTC(y < 1900 ? y+1900 : y,m-1,d))
  return n < 0 || n > 2958465 ? fail('#NUM!') : n
}
function asDay(v) {
  const raw = scalar(v)
  const parts = typeof raw === 'string' && /^(\d{4})-(\d\d?)-(\d\d?)$/.exec(raw)
  const n = parts ? date(...parts.slice(1).map(Number)) : integer(v)
  return n < 0 || n > 2958465 ? fail('#NUM!') : n
}
function parts(value) {
  const n = asDay(value)
  if (n === 60) return [1900,2,29]
  if (!n) return [1900,1,0]
  const dt = new Date(epoch + (n > 60 ? n-1 : n)*day)
  return [dt.getUTCFullYear(),dt.getUTCMonth()+1,dt.getUTCDate()]
}
function weekday(value,type=1) {
  const sun = (asDay(value)+6)%7
  const k = integer(type)
  if (k === 1 || k === 17) return sun+1
  if (k === 3) return (sun+6)%7
  if (k === 2 || (k >= 11 && k <= 16)) return (sun+7-(k === 2 ? 1 : k-10))%7+1
  fail('#NUM!')
}
function weekdays(holidays) {
  const days = new Set(flat([holidays]).filter(v => v != null).map(asDay))
  return n => weekday(n,2) <= 5 && !days.has(n)
}
export const dates = {
  DATE: (y,m,d) => date(integer(y),integer(m),integer(d)),
  DAY: v => parts(v)[2], MONTH: v => parts(v)[1], YEAR: v => parts(v)[0],
  TIME: (h,m,s) => {
    const seconds = integer(h)*3600 + integer(m)*60 + integer(s)
    return seconds < 0 ? fail('#NUM!') : seconds%86400/86400
  },
  DAYS: (end,start) => asDay(end)-asDay(start),
  DATEDIF: (start,end,unit) => {
    const a = asDay(start), b = asDay(end)
    if (b < a) fail('#NUM!')
    const [y,m,d] = parts(a), [year,month,day] = parts(b)
    const months = (year-y)*12 + month-m - Number(day < d)
    switch (text(unit).toUpperCase()) {
      case 'D': return b-a
      case 'Y': return Math.floor(months/12)
      case 'M': return months
      case 'YM': return months%12
      case 'MD': return b-date(year,month-Number(day<d),d)
      case 'YD': return b-date(y+Math.floor(months/12),m,d)
      default: fail('#NUM!')
    }
  },
  WEEKDAY: weekday,
  NETWORKDAYS: (start,end,holidays) => {
    const a=asDay(start), b=asDay(end), work=weekdays(holidays)
    let count=0
    for (let i=Math.min(a,b);i<=Math.max(a,b);i++) if (work(i)) count++
    return b < a ? -count : count
  },
  WORKDAY: (start,days,holidays) => {
    let n = asDay(start), left = Math.abs(integer(days))
    const work = weekdays(holidays)
    if (left > 2958465) fail('#NUM!')
    while (left) {
      n += Math.sign(num(days))
      if (work(n)) left--
    }
    return n
  },
}
export const nowSerial = timestamp => serial(timestamp)
