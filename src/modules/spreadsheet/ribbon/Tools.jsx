import './tools.css'

export default function Tools({ style, format, copy, paste, fill, merge, merged, shift, copied }) {
  const toggle = (name, label, content) => <button aria-label={label} title={label}
    aria-pressed={!!style[name]} onClick={() => format({ [name]: !style[name] })}>{content}</button>
  return <div className="sheet-tools" role="group" aria-label="Home ribbon">
    <div>
      <button onClick={() => copy()}>Copy</button>
      <button disabled={!copied} onClick={() => paste()}>Paste</button>
    </div>
    <div>
      <select aria-label="Font" value={style.font ?? 'Arial'} onChange={e => format({ font:e.target.value })}>
        {['Arial','Georgia','Times New Roman','Courier New','Verdana'].map(font => <option key={font}>{font}</option>)}
      </select>
      <select aria-label="Font size" value={style.size ?? 14} onChange={e => format({ size:+e.target.value })}>
        {[10,11,12,14,16,18,20,22].map(size => <option key={size}>{size}</option>)}
      </select>
      {toggle('bold','Bold',<b>B</b>)}
      {toggle('italic','Italic',<i>I</i>)}
      {toggle('underline','Underline',<u>U</u>)}
      {toggle('border','All borders','▦')}
      {['color','fill'].map(key => <label key={key} title={key === 'color' ? 'Font color' : 'Fill color'}>
        {key === 'color' ? 'A' : 'Fill'}
        <input type="color" aria-label={key === 'color' ? 'Font color' : 'Fill color'}
          value={style[key] ?? (key === 'color' ? '#21211e' : '#ffffff')}
          onChange={e => format({ [key]:e.target.value })} />
      </label>)}
    </div>
    <div>
      <select aria-label="Alignment" value={style.align ?? ''} onChange={e => format({ align:e.target.value })}>
        <option value="">Align</option><option value="left">Left</option><option value="center">Center</option><option value="right">Right</option>
      </select>
      <select aria-label="Number format" value={style.format ?? 'General'} onChange={e => format({ format:e.target.value })}>
        <option>General</option><option>Number</option><option value="Currency">₹ Currency</option><option>Percentage</option>
      </select>
      <button onClick={merge}>{merged ? 'Unmerge' : 'Merge'}</button>
    </div>
    <div>
      <button onClick={() => fill('down')}>Fill down</button>
      <button onClick={() => fill('right')}>Fill right</button>
      <select aria-label="Row and column operations" value="" onChange={e => shift(e.target.value)}>
        <option value="" disabled>Cells</option>
        <option value="+r">Insert row above</option><option value="+c">Insert column left</option>
        <option value="-r">Delete row</option><option value="-c">Delete column</option>
      </select>
      <button onClick={() => format({ reset:true })}>Clear formats</button>
    </div>
  </div>
}
