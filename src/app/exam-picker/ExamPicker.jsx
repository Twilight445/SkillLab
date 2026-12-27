import { useExamStore } from '../../core/useExamStore'
import { EXAM_PRESETS, findPreset } from '../../data/presets'

export default function ExamPicker() {
  const id = useExamStore(state => state.selectedExamId)
  const selectExam = useExamStore(state => state.setSelectedExam)
  const preset = findPreset(id)
  return <div className="mt-5">
    <label className="block text-sm font-bold" htmlFor="preset">Practice preset</label>
    <select id="preset" className="mt-1 w-full max-w-xs rounded-lg border-2 bg-white p-2"
      value={id ?? ''} onChange={event => selectExam(event.target.value || null)}>
      <option value="">General practice</option>
      {EXAM_PRESETS.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
    </select>
    <a className="mt-3 block w-fit rounded-lg bg-black px-5 py-3 font-bold text-white hover:underline" href="#typing">Timed typing test →</a>
    {preset && <div role="status" className="mt-2 text-sm">
      Sample typing targets · {preset.durationSec / 60} min · {preset.minWpm} WPM · {preset.minAccuracy}% accuracy
      <br />Warm-ups are untimed. Check the official notice for exam rules.
    </div>}
  </div>
}
