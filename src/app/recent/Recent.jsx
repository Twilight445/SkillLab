import { describe, supported } from '../../modules/scorecard/report'

export default function Recent({ history }) {
  const rows = []
  for (let i=history.length-1; i>=0 && rows.length<3; i--) {
    const result = history[i]
    if (!supported(result)) continue
    const { skill, title, date } = describe(result)
    const summary = result.type === 'typing'
      ? result.netWpm+' WPM · '+result.accuracy+'%'
      : result.score+' / '+result.maxScore+' self-assessed'
    rows.push(<li key={i}>
      <a className="flex items-center justify-between gap-4 flex-wrap px-5 py-4 hover:bg-amber-50" href={'#scorecard/'+(i+1)}>
        <div><div className="font-bold">{skill} · {title}</div><time className="text-sm text-stone-600" dateTime={result.completedAt}>{date}</time></div>
        <span className="font-bold">{summary} <span className="ml-3" aria-hidden="true">→</span></span>
      </a>
    </li>)
  }
  return <section className="mt-10">
    <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
      <h2>Recent results</h2>
      {rows.length>0 && <a href="#scorecard" className="font-bold underline underline-offset-4">All attempts →</a>}
    </div>
    {rows.length ? <ul className="overflow-hidden rounded-2xl border-2 bg-white divide-y divide-stone-300">{rows}</ul>
      : <p className="rounded-2xl border-2 border-dashed border-stone-400 p-5">Complete a typing test or submit a Word or PowerPoint checklist to see your results here.</p>}
  </section>
}
