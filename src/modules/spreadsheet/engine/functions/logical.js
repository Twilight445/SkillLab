import { truth, flat } from '../evaluator/coercion.js'
import { fail, FormulaError } from '../evaluator/errors.js'

// Branches are thunks so unused expressions never evaluate or introduce cycles.
export function logical(name,args,visit) {
  const at = i => visit(args[i])
  if (name === 'IF') return truth(at(0)) ? at(1) : args.length === 3 ? at(2) : false
  if (name === 'IFS') {
    if (args.length%2) fail()
    for (let i=0;i<args.length;i+=2) if (truth(at(i))) return at(i+1)
    fail('#N/A')
  }
  try { return at(0) }
  catch (error) {
    if (!(error instanceof FormulaError) || error.message === '#CIRC!' ||
      (name === 'IFNA' && error.message !== '#N/A')) throw error
    return at(1)
  }
}
export const booleanFns = {
  AND: (...a) => flat(a).every(truth),
  OR: (...a) => flat(a).some(truth),
  NOT: a => !truth(a),
}
