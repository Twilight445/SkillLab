export default function ScorecardView({ result, preset, onRetry }) {
  const scores = result?.type === 'typing' && [
    ['Net WPM', result.netWpm], ['Gross WPM', result.grossWpm], ['Accuracy', result.accuracy + '%'],
    ['Full mistakes', result.fullMistakes], ['Half mistakes', result.halfMistakes],
    ['Skipped words', result.skippedWords], ['Extra words', result.extraWords],
  ]
  return <section className="panel bg-white p-6 sm:p-10">
    <h1 className="text-4xl font-bold">Scorecard</h1>
    {['word','presentation'].includes(result?.type) ? <>
      <p>{result.type === 'word' ? 'Word' : 'PowerPoint'} practice · {result.heading} · {new Date(result.completedAt).toLocaleString()}</p>
      <h2 className="mt-6">Self-assessed score {result.score} / {result.maxScore}</h2>
      <ul className="mt-5 space-y-2">{result.checks.map(({ label, done }) =>
        <li key={label}><strong className={done ? 'text-green-800' : 'text-amber-800'}>{done ? 'Done' : 'Review'}</strong> · {label}</li>
      )}</ul>
      <button className="action mr-5" onClick={onRetry}>Retry drill</button>
    </> : scores ? <>
      <p>{preset.name} · {result.durationSec / 60} minutes · {new Date(result.completedAt).toLocaleString()}</p>
      <h2 className="mt-6">{result.passed ? 'Practice targets met' : 'Practice targets not met'}</h2>
      <p>Targets: {preset.minWpm} net WPM and {preset.minAccuracy}% accuracy. Check the official notice for exam rules.</p>
      <dl className="grid grid-cols-2 lg:grid-cols-4 gap-3 my-6">
        {scores.map(([name, value]) => <div className="rounded-xl bg-violet-100 p-4" key={name}>
          <dt>{name}</dt><dd className="text-2xl font-bold">{value}</dd>
        </div>)}
      </dl>
      <p>Full mistakes include skipped and extra words. Case and punctuation differences count as half a mistake per word.</p>
      <p>Weak keys: {result.weakKeys.slice(0, 10).map(({ key, count }) => key + ' × ' + count).join(', ') || 'None'}</p>
      <button className="action mr-5" onClick={onRetry}>Retry test</button>
    </> : <p>No scored tests yet. Complete a typing test, Word drill or presentation to see your results.</p>}
    <a className="inline-block mt-5 font-bold underline" href="#home">Choose a skill</a>
  </section>
}
