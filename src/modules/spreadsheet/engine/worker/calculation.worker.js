import { createCalculator } from '../dependencies/recalculate.js'

const calculate = createCalculator()
self.onmessage = ({ data: { revision, sheets, timestamp } }) => {
  self.postMessage({ revision, ...calculate({ workbook: { sheets }, timestamp }) })
}
