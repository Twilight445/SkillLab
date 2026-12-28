import { useState } from 'react'
import { findPreset, GENERAL_PRESET } from '../../data/presets'
import { describe, supported } from './report'
import Downloads from './Downloads'

export default function ScorecardView({ result:latest, preset:latestPreset, history = [], initialResult, onSelect, onRetry }) {
  const [selected,setSelected] = useState(null)
  const attempts = history.filter(supported).reverse()
  if (supported(latest) && attempts[0] !== latest) attempts.unshift(latest)
  const requested = attempts.indexOf(initialResult)
  const index = selected ?? (initialResult === undefined ? 0 : requested)
  const result = attempts[index]
  const preset = result === latest && latestPreset ? latestPreset : findPreset(result?.examId) ?? GENERAL_PRESET
  const report = result && describe(result,preset)
  const scores = result?.type === 'typing' && report.details
  return <section className="panel bg-white p-6 sm:p-10">
    <h1 className="text-4xl font-bold">Scorecard</h1>
    {attempts.length > 0 && <label className="block mt-5 font-bold">
      Saved attempts ({attempts.length})
      <select className="block mt-2 w-full min-w-0 rounded-lg border-2 p-3 font-normal bg-stone-50"
        value={index} onChange={e => {
          const next = Number(e.target.value)
          if (onSelect) onSelect(attempts[next])
          else setSelected(next)
        }}>
        {index < 0 && <option value="-1" disabled>Choose an available attempt</option>}
        {attempts.map((attempt,i) => {
          const { skill,title,date } = describe(attempt)
          return <option key={i} value={i}>{i === 0 ? 'Latest · ' : ''}{skill} · {title} · {date}</option>
        })}
      </select>
    </label>}
    {['word','presentation'].includes(result?.type) ? <>
      <h2 className="mt-6">{report.outcome}</h2>
      <ul className="mt-5 space-y-2">{result.checks.map(({ label, done }) =>
        <li key={label}><strong className={done ? 'text-green-800' : 'text-amber-800'}>{done ? 'Done' : 'Review'}</strong> · {label}</li>
      )}</ul>
      <button className="action mr-5" onClick={() => onRetry(result)}>Retry drill</button>
    </> : scores ? <>
      <h2 className="mt-6">{report.outcome}</h2>
      <p>{report.targets}. Check the official notice for exam rules.</p>
      <dl className="grid grid-cols-2 lg:grid-cols-4 gap-3 my-6">
        {scores.map(([name, value]) => <div className="rounded-xl bg-violet-100 p-4" key={name}>
          <dt>{name}</dt><dd className="text-2xl font-bold">{value}</dd>
        </div>)}
      </dl>
      <p>Full mistakes include skipped and extra words. Case and punctuation differences count as half a mistake per word.</p>
      <p>Weak keys · {report.keys}</p>
      <button className="action mr-5" onClick={() => onRetry(result)}>Retry test</button>
    </> : index < 0 ? <p>This attempt is unavailable in this browser.</p> : <p>No scored tests yet. Complete a typing test, Word drill or presentation to see your results.</p>}
    {result && <Downloads key={index} result={result} preset={preset} />}
    <a className="inline-block mt-5 font-bold underline" href="#home">Choose a skill</a>
  </section>
}
