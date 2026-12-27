import { useState } from 'react'
import { useExamStore } from '../../core/useExamStore'
import { findPreset } from '../../data/presets'
import { PASSAGES } from '../../data/typing/passages'

export default function Warmup({ preset, passage: supplied }) {
  const selected = useExamStore(state => findPreset(state.selectedExamId))
  const language = (preset ?? selected)?.language ?? 'en'
  const passage = supplied ?? PASSAGES[language][0]
  const [text, setText] = useState('')
  const normalized = text.normalize('NFC')
  const target = passage.normalize('NFC')
  const segmenter = new Intl.Segmenter(language, { granularity: 'grapheme' })
  const length = value => Array.from(segmenter.segment(value)).length
  return <>
    <p>Copy the sentence exactly, including punctuation.</p>
    <blockquote lang={language} className="my-4 bg-violet-100 p-4">{passage}</blockquote>
    <textarea lang={language} aria-label="Your passage" spellCheck="false" rows={3} value={text}
      onChange={event => setText(event.target.value)} />
    <p role="status">{normalized === target ? 'Exact match!' : target.startsWith(normalized)
      ? length(normalized) + ' of ' + length(target) + ' characters' : 'Check the spelling, spaces and punctuation.'}</p>
  </>
}
