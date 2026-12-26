import { useState } from 'react'

export default function TypingView({ passage = 'The train from Puri reached Cuttack at 9:15 a.m.' }) {
  const [text, setText] = useState('')
  return <>
    <p>Copy the sentence exactly, including punctuation.</p>
    <blockquote className="my-4 bg-violet-100 p-4">{passage}</blockquote>
    <textarea aria-label="Your passage" spellCheck="false" rows={3} value={text}
      onChange={event => setText(event.target.value)} />
    <p role="status">{text === passage ? 'Exact match!' : passage.startsWith(text)
      ? text.length + ' of ' + passage.length + ' characters' : 'Check the spelling, spaces and punctuation.'}</p>
  </>
}
