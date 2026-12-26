export default function SpreadsheetView() {
  return <>
    <p>Cell A1 contains 12 and A2 contains 18. Write a SUM formula in A3 to add them.</p>
    <label className="block my-4">A3<input autoComplete="off" placeholder="=" /></label>
    <details><summary>Reveal answer</summary><p><code>=SUM(A1:A2)</code> returns 30.</p></details>
  </>
}
