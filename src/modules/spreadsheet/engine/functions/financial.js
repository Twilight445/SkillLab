import { num } from '../evaluator/coercion.js'
import { fail } from '../evaluator/errors.js'

export function financial(name, inputs) {
  const [rate,a,b,c=0,type=0] = inputs.map(num)
  if (name === 'NPER') {
    if (!rate) return a ? -(b+c)/a : fail('#DIV/0!')
    const payment = a*(1+rate*type)/rate
    return Math.log((payment-c)/(payment+b))/Math.log1p(rate)
  }
  const growth = (1+rate)**a
  const factor = rate ? (growth-1)/rate*(1+rate*type) : a
  if (name === 'PMT') return factor ? -(b*growth+c)/factor : fail('#DIV/0!')
  if (name === 'FV') return -(c*growth + b*factor)
  return growth ? -(c+b*factor)/growth : fail('#DIV/0!')
}
