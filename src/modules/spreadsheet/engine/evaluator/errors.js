export const explanations = {
  '#DIV/0!': 'Check the divisor or supply numeric data for the average.',
  '#VALUE!': 'Check the formula syntax, argument types and range sizes.',
  '#REF!': 'Check the sheet name and addresses within A1 to IV10000.',
  '#NAME?': 'Check the function name or put text in double quotes.',
  '#N/A': 'Check the lookup value and the search range.',
  '#NUM!': 'Check the numeric limits and date arguments.',
  '#CIRC!': 'Remove the reference that leads back to this cell.',
}
export class FormulaError extends Error {}
export function fail(code = '#VALUE!') { throw new FormulaError(code) }
export function finite(n) { return Number.isFinite(n) ? n : fail('#NUM!') }
