import { useState } from 'react'

export default function Slide({ slide, change }) {
  const [editing,setEditing] = useState(null)
  function field(key,placeholder) {
    const value = slide[key]
    const content = key === 'body' && slide.bullets && value
      ? <ul>{value.split('\n').map((line,i) => <li key={i}>{line}</li>)}</ul>
      : value
    if (!change) return <div className={key}>{content}</div>
    if (editing === key) return <textarea className={key} aria-label={'Slide '+key} autoFocus
      onFocus={e => e.target.select()} value={value} placeholder={placeholder}
      onChange={e => change({ [key]:e.target.value })} onBlur={() => setEditing(null)}
      onKeyDown={e => { if (e.key === 'Escape') e.target.blur() }}/>
    return <button className={key} aria-label={'Edit '+key} onClick={() => setEditing(key)}>
      {content || <span>{placeholder}</span>}
    </button>
  }
  return <div className={'ppt-slide '+(slide.cover ? 'cover' : '')}>
    <div className="ppt-art" aria-hidden="true"><i/><i/><i/></div>
    {field('title','Click to add title')}
    {field('body',slide.cover ? 'Click to add subtitle' : 'Click to add text')}
  </div>
}
