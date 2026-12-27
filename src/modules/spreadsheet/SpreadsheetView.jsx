import { SPREADSHEET_TASKS } from '../../data/spreadsheet/tasks'

export default function SpreadsheetView({ taskSpec = SPREADSHEET_TASKS[0] }) {
  const check = taskSpec.checks[0]
  return <>
    <p>{taskSpec.prompt}</p>
    <label className="block my-4">{check.cell}<input autoComplete="off" placeholder="=" /></label>
    <details><summary>Reveal answer</summary><p><code>{check.expectedFormula}</code> returns {check.expectedVal}.</p></details>
  </>
}
