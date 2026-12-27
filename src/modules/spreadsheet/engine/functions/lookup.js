import { wildcard } from './wildcard.js'
import { compare, matrix, integer, truth, scalar } from '../evaluator/coercion.js'
import { fail } from '../evaluator/errors.js'

function find(list, target, mode, backwards=false) {
  const pattern = scalar(target)
  const match = typeof pattern === 'string' && (mode === 2 || (mode === 0 && /[?*]/.test(pattern))) ? wildcard(pattern) : null
  let closest = -1
  for (let n=0; n<list.length; n++) {
    const i = backwards ? list.length-1-n : n
    if (match) {
      if (typeof list[i] === 'string' && match(list[i])) return i
      continue
    }
    const order = compare(list[i],target)
    if (!order) return i
    if (order*mode > 0 && (closest < 0 || compare(list[i],list[closest])*mode < 0)) closest = i
  }
  if (closest < 0) fail('#N/A')
  return closest
}
function lookup(value, data, offset, approx=true) {
  const grid = matrix(data)
  const col = integer(offset)-1
  if (col < 0) fail()
  if (col >= grid[0].length) fail('#REF!')
  return grid[find(grid.map(row => row[0]),value,truth(approx) ? -1 : 0)][col] ?? 0
}
export const lookups = {
  VLOOKUP: lookup,
  HLOOKUP: (v,data,n,approx) => {
    const table = matrix(data)
    return lookup(v,table[0].map((_,i) => table.map(row => row[i])),n,approx)
  },
  MATCH: (target,values,mode=1) => find(matrix(values).flat(),target,-integer(mode))+1,
  INDEX: (data,r,c) => {
    const table = matrix(data)
    const row = integer(r)
    const x = c === undefined && table.length === 1 ? row : integer(c ?? 1)
    const y = c === undefined && table.length === 1 ? 1 : row
    if (x < 1 || y < 1 || x > table[0].length || y > table.length) fail('#REF!')
    return table[y-1][x-1] ?? 0
  },
  XLOOKUP: (target,keys,values,fallback,mode=0,direction=1) => {
    const list = matrix(keys).flat(), output = matrix(values).flat()
    if (list.length !== output.length || ![0,-1,1,2].includes(integer(mode))) fail()
    try { return output[find(list,target,integer(mode),integer(direction)<0)] ?? 0 }
    catch (error) {
      if (error.message === '#N/A' && fallback !== undefined) return scalar(fallback)
      throw error
    }
  },
}
