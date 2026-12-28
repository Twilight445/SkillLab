import { useState } from 'react'
import {
  ClipboardPaste, Copy, Bold, Italic, Underline, Grid2X2, PaintBucket, Baseline,
  AlignLeft, AlignCenter, AlignRight, TableCellsMerge, IndianRupee, Percent, Hash,
  ArrowDownToLine, ArrowRightToLine, Eraser, RemoveFormatting, Sigma, FileSpreadsheet,
  TableRowsSplit, TableColumnsSplit, ArrowDownAZ, Funnel, ListChecks, CopyMinus,
  TableProperties, SquareFunction, Grid3X3, ZoomIn, ZoomOut, Eye, ChevronUp, ChevronDown,
} from 'lucide-react'
import './tools.css'

const tabs = ['Home','Insert','Formulas','Data','View']
function Group({ name,children }) {
  return <section><div>{children}</div><small>{name}</small></section>
}
function Tool({ icon:Icon, label, small, tall, ...props }) {
  return <button title={label} aria-label={label} className={tall ? 'tall' : ''} {...props}>
    <Icon size={tall ? 26 : 16} strokeWidth={1.8} />{!small && label}
  </button>
}

function Home({ style, format, copy, paste, fill, merge, merged, shift, copied, clear, sum, open }) {
  const toggle = (name,label,icon) => <Tool small icon={icon} label={label}
    aria-pressed={!!style[name]} onClick={() => format({ [name]: !style[name] })} />
  return <>
    <Group name="Clipboard">
      <Tool tall icon={ClipboardPaste} label="Paste" disabled={!copied} onClick={() => paste()} />
      <Tool tall icon={Copy} label="Copy" onClick={() => copy()} />
    </Group>
    <Group name="Font">
      <div className="stack">
        <div>
          <select aria-label="Font" className="flex-1 min-w-0" value={style.font ?? 'Arial'} onChange={e => format({ font:e.target.value })}>
            {['Arial','Georgia','Times New Roman','Courier New','Verdana'].map(font => <option key={font}>{font}</option>)}
          </select>
          <select aria-label="Font size" value={style.size ?? 14} onChange={e => format({ size:+e.target.value })}>
            {[10,11,12,14,16,18,20,22].map(size => <option key={size}>{size}</option>)}
          </select>
        </div>
        <div>
          {toggle('bold','Bold',Bold)}
          {toggle('italic','Italic',Italic)}
          {toggle('underline','Underline',Underline)}
          {toggle('border','All borders',Grid2X2)}
          {['fill','color'].map(key => <label key={key} title={key === 'color' ? 'Font color' : 'Fill color'}>
            {key === 'color' ? <Baseline size={16}/> : <PaintBucket size={16}/>}
            <input type="color" aria-label={key === 'color' ? 'Font color' : 'Fill color'}
              value={style[key] ?? (key === 'color' ? '#21211e' : '#ffdc60')}
              onChange={e => format({ [key]:e.target.value })} />
          </label>)}
        </div>
      </div>
    </Group>
    <Group name="Alignment">
      <div className="stack">
        <div>{[AlignLeft,AlignCenter,AlignRight].map((icon,i) => {
          const align = ['left','center','right'][i]
          return <Tool key={align} small icon={icon} label={'Align '+align} aria-pressed={style.align === align}
            onClick={() => format({align:style.align === align ? '' : align})} />
        })}</div>
        <Tool icon={TableCellsMerge} label={merged ? 'Unmerge' : 'Merge'} onClick={merge}/>
      </div>
    </Group>
    <Group name="Number">
      <div className="stack">
        <select aria-label="Number format" value={style.format ?? 'General'} onChange={e => format({ format:e.target.value })}>
          <option>General</option><option>Number</option><option value="Currency">₹ Currency</option><option>Percentage</option>
        </select>
        <div>{[IndianRupee,Percent,Hash].map((icon,i) => {
          const name = ['Currency','Percentage','Number'][i]
          return <Tool key={name} small icon={icon} label={name} aria-pressed={style.format === name} onClick={() => format({format:name})}/>
        })}</div>
      </div>
    </Group>
    <Group name="Styles">
      <Tool icon={TableProperties} tall label="Conditional formatting" onClick={() => open('Conditional formatting')}/>
    </Group>
    <Group name="Cells">
      <div className="stack">
        <select aria-label="Row and column operations" value="" onChange={e => shift(e.target.value)}>
          <option value="" disabled>Insert / Delete</option>
          <option value="+r">Insert row above</option><option value="+c">Insert column left</option>
          <option value="-r">Delete row</option><option value="-c">Delete column</option>
        </select>
        <Tool icon={RemoveFormatting} label="Clear formats" onClick={() => format({ reset:true })}/>
      </div>
    </Group>
    <Group name="Editing">
      <div className="stack">
        <Tool icon={Sigma} label="AutoSum" onClick={sum}/>
        <Tool icon={Eraser} label="Clear contents" onClick={clear}/>
      </div>
      <div className="stack">
        <Tool icon={ArrowDownToLine} label="Fill down" onClick={() => fill('down')}/>
        <Tool icon={ArrowRightToLine} label="Fill right" onClick={() => fill('right')}/>
      </div>
    </Group>
  </>
}

export default function Tools({ command, open, busy, insert, show, toggleShow, lines, toggleLines, zoom, setZoom, ...tools }) {
  const [tab,setTab] = useState('Home')
  const [collapsed,collapse] = useState(false)
  function activate(name) { setTab(name); collapse(false) }
  function navigate(e) {
    const delta = {ArrowLeft:-1,ArrowRight:1}[e.key]
    if (!delta) return
    e.preventDefault()
    const i = (tabs.indexOf(tab)+delta+tabs.length)%tabs.length
    activate(tabs[i])
    e.currentTarget.children[i].focus()
  }
  return <>
    <div className="ribbon-tabs">
      <div role="tablist" aria-label="Workbook ribbon" onKeyDown={navigate}>
        {tabs.map(name => <button key={name} role="tab" id={'tab-'+name} aria-selected={tab === name}
          tabIndex={tab === name ? 0 : -1} aria-controls="sheet-tools" onClick={() => activate(name)}>{name}</button>)}
      </div>
      <Tool small icon={collapsed ? ChevronDown : ChevronUp} label={collapsed ? 'Expand ribbon' : 'Collapse ribbon'} onClick={() => collapse(!collapsed)}/>
    </div>
    <div hidden={collapsed} id="sheet-tools" className="sheet-tools" role="tabpanel" aria-labelledby={'tab-'+tab}>
      {tab === 'Home' && <Home {...tools} open={open}/>}
      {tab === 'Insert' && <>
        <Group name="Cells">
          <Tool tall icon={TableRowsSplit} label="Row above" onClick={() => tools.shift('+r')}/>
          <Tool tall icon={TableColumnsSplit} label="Column left" onClick={() => tools.shift('+c')}/>
        </Group>
        <Group name="Worksheets">
          <Tool tall icon={FileSpreadsheet} label="New sheet" onClick={() => command({type:'add'})}/>
          <Tool tall icon={Copy} label="Copy sheet" onClick={() => command({type:'duplicate'})}/>
        </Group>
      </>}
      {tab === 'Formulas' && <>
        <Group name="Function library">
          <Tool tall icon={Sigma} label="AutoSum" onClick={tools.sum}/>
          {['AVERAGE','COUNT','MAX','MIN','IF','SUMIF'].map(name => <Tool key={name} tall icon={SquareFunction} label={name} onClick={() => insert('='+name+'(')}/>)}
        </Group>
        <Group name="Formula auditing"><Tool tall icon={Eye} label="Show formulas" aria-pressed={show} onClick={toggleShow}/></Group>
      </>}
      {tab === 'Data' && <>
        <Group name="Sort & filter">
          <Tool tall icon={ArrowDownAZ} label="Sort" disabled={busy} onClick={() => open('Sort')}/>
          <Tool tall icon={Funnel} label="Filter" disabled={busy} onClick={() => open('Filter')}/>
        </Group>
        <Group name="Data tools">
          <Tool tall icon={CopyMinus} label="Remove duplicates" disabled={busy} onClick={() => open('Remove duplicates')}/>
          <Tool tall icon={ListChecks} label="Data validation" onClick={() => open('Data validation')}/>
        </Group>
      </>}
      {tab === 'View' && <>
        <Group name="Show">
          <Tool tall icon={Grid3X3} label="Gridlines" aria-pressed={lines} onClick={toggleLines}/>
          <Tool tall icon={Eye} label="Show formulas" aria-pressed={show} onClick={toggleShow}/>
        </Group>
        <Group name="Zoom">
          <Tool tall icon={ZoomOut} label="Zoom out" disabled={zoom <= 50} onClick={() => setZoom(zoom === 90 ? 75 : zoom-25)}/>
          <button onClick={() => setZoom(100)}>100%</button>
          <Tool tall icon={ZoomIn} label="Zoom in" disabled={zoom >= 200} onClick={() => setZoom(zoom === 90 ? 100 : zoom+25)}/>
        </Group>
      </>}
    </div>
  </>
}
