import { useExamStore } from '../../core/useExamStore'
import { EXAM_PRESETS, findPreset, GENERAL_PRESET } from '../../data/presets'

export default function ExamPicker() {
  const id = useExamStore(state => state.selectedExamId)
  const selectExam = useExamStore(state => state.setSelectedExam)
  const preset = findPreset(id) ?? GENERAL_PRESET
  return <div className="mt-5">
    <label className="block text-sm font-bold" htmlFor="preset">Typing preset</label>
    <div className="flex flex-wrap gap-2 mt-1">
    <select id="preset" className="min-w-0 max-w-full rounded-lg border-2 bg-white p-2"
      value={id ?? ''} onChange={event => selectExam(event.target.value || null)}>
      <option value="">General practice</option>
      {EXAM_PRESETS.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
    </select>
    <a className="block w-fit rounded-lg bg-black px-5 py-3 font-bold text-white hover:underline" href="#typing">Timed typing test →</a>
    </div>
    <div role="status" className="mt-2 text-sm">
      Sample typing targets · {preset.durationSec / 60} min · {preset.minWpm} WPM · {preset.minAccuracy}% accuracy
    </div>
  </div>
}
