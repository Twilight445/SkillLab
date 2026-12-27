import { bounds } from '../../workbook/model.js'
import { registry } from '../functions/registry.js'
import { math } from '../functions/math.js'
import { stats } from '../functions/statistical.js'
import { lookups } from '../functions/lookup.js'
import { strings } from '../functions/text.js'
import { dates, nowSerial } from '../functions/datetime.js'
import { financial } from '../functions/financial.js'
import { booleanFns, logical } from '../functions/logical.js'
import { num, scalar, binary } from './coercion.js'
import { fail, finite } from './errors.js'

const functions = { ...math, ...stats, ...strings, ...dates, ...lookups, ...booleanFns,
  TRUE: () => true, FALSE: () => false, ISNUMBER: x => typeof scalar(x) === 'number',
  ISTEXT: x => typeof scalar(x) === 'string', ISBLANK: x => scalar(x) === null }

export function evaluate(ast, context) {
  function resolve(ref) {
    if (!ref.point) fail('#REF!')
    return ref.sheet ? context.sheetId(ref.sheet) ?? fail('#REF!') : context.id
  }
  function run(node) {
    if ('value' in node) return node.value
    if (node.error) fail(node.error)
    if (node.kind === 'ref') {
      const { first, last } = node
      const id = resolve(first)
      if (!last.point || (last.sheet && resolve(last) !== id)) fail('#REF!')
      if (first === last) return context.read(id, first.point)
      const { top, bottom, left, right } = bounds(first.point,last.point)
      context.prepareRange(id,top,bottom,left,right)
      const rows = []
      for (let r=top; r<=bottom; r++) {
        const row = []
        for (let c=left; c<=right; c++) row.push(context.read(id,{ r,c },true))
        rows.push(row)
      }
      return rows
    }
    if (node.op) {
      if (node.left) return binary(node.op,visit(node.left),visit(node.right))
      const value = num(visit(node.right))
      return node.op === '%' ? value/100 : node.op === '-' ? -value : value
    }
    const { name, args } = node
    const spec = registry.get(name) ?? fail('#NAME?')
    if (args.length < spec.min || args.length > spec.max) fail()
    if (['IF','IFS','IFERROR','IFNA'].includes(name)) return logical(name,args,visit)
    if (name === 'ROW' || name === 'COLUMN') {
      if (args.length && !args[0].first) fail()
      if (args.length) resolve(args[0].first)
      const point = args[0]?.first.point ?? context.point
      return (name === 'ROW' ? point.r : point.c)+1
    }
    if (name === 'TODAY' || name === 'NOW') {
      const serial = nowSerial(context.timestamp)
      return name === 'NOW' ? serial : Math.floor(serial)
    }
    const values = args.map(arg => {
      const result = visit(arg)
      if (arg.first && arg.first === arg.last && ['SUM','AVERAGE','MAX','MIN','PRODUCT','MEDIAN','MODE'].includes(name))
        return [[result]]
      return result
    })
    if (['PMT','PV','FV','NPER'].includes(name)) return financial(name,values)
    return functions[name](...values)
  }
  function visit(node) {
    const result = run(node)
    if (typeof result === 'number') return finite(result)
    if (typeof result === 'string' && result.length > 32767) fail()
    return result
  }
  const result = visit(ast)
  if (Array.isArray(result)) fail()
  return result ?? 0
}
