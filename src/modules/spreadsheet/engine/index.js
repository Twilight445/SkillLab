import { parseCell } from '../workbook/model.js'
import { createCalculator } from './dependencies/recalculate.js'
export { parseFormula } from './parser/parser.js'
export { translateFormula } from './parser/references.js'
export { createCalculator }

export const calculateWorkbook = options => createCalculator()(options)

export function evaluateFormula({ formula, workbook, sheetId, address, timestamp }) {
  const point = parseCell(address)
  if (!point || !workbook.sheets.some(s => s.id === sheetId)) return '#REF!'
  const { r,c } = point
  const sheets = workbook.sheets.map(sheet => sheet.id === sheetId ? {
    ...sheet, rows: { ...sheet.rows, [r]: { ...sheet.rows[r], [c]: formula } },
  } : sheet)
  return calculateWorkbook({ workbook: { sheets }, timestamp }).results[sheetId]?.[r]?.[c] ?? '#VALUE!'
}
