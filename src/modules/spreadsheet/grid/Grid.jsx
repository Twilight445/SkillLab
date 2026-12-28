import { matches } from '../data-tools/rules'
import { cellStyle as appearance, display, mergedAt, step, styleAt } from '../formatting/cells'
import { literal } from '../engine/evaluator/coercion'
import { useLayoutEffect, useRef, useState } from 'react'
import { ROWS, COLS, address, column, read } from '../workbook/model'

const arrows = { ArrowDown: [1, 0], ArrowUp: [-1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }
const gutter = 54
const header = 29
const span = (start, size, limit) => Array.from({ length: Math.min(size, limit - start) }, (_, i) => start + i)

export default function Grid({ sheet, tools, grid, rows, anchor, reveal: end, range, select, begin, edit, editor, zoom, dispatch, results, show, colors, pick, activeEditor }) {
  const [view, setView] = useState({ x: 0, y: 0, w: 0, h: 0 })
  const dragging = useRef(false)
  const filling = useRef(false)
  function finishDrag(e) {
    dragging.current = false
    if (!filling.current) return
    filling.current = false
    const box = grid.current.getBoundingClientRect()
    const r = Math.min(ROWS-1, Math.floor((e.clientY-box.top+view.y-header)/height))
    const c = Math.min(COLS-1, Math.floor((e.clientX-box.left+view.x-gutter)/width))
    if (r > range.bottom || c > range.right) {
      tools.fill((r-range.bottom)*height >= (c-range.right)*width ? 'down' : 'right', { r,c })
    }
  }
  const width = Math.round(112 * zoom)
  const height = Math.round(28 * zoom)
  useLayoutEffect(() => {
    const el = grid.current
    function measure() {
      setView({ x: el.scrollLeft, y: el.scrollTop, w: el.clientWidth, h: el.clientHeight })
    }
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    el.addEventListener('scroll', measure)
    measure()
    el.focus()
    return () => {
      observer.disconnect()
      el.removeEventListener('scroll', measure)
    }
  }, [grid])

  useLayoutEffect(() => {
    const el = grid.current
    const x = end.c * width
    const y = end.r * height
    el.scrollLeft = Math.max(x + width + gutter - el.clientWidth, Math.min(el.scrollLeft, x))
    el.scrollTop = Math.max(y + height + header - el.clientHeight, Math.min(el.scrollTop, y))
  }, [grid, end, width, height, view.w, view.h])

  function keyDown(e) {
    if (e.target !== grid.current || e.isComposing || e.altKey) return
    const { key, shiftKey } = e
    const ctrl = e.ctrlKey || e.metaKey
    const base = shiftKey ? end : anchor
    const direction = shiftKey ? -1 : 1
    if (arrows[key]) select(step(sheet,base, ...arrows[key], ctrl), shiftKey)
    else if (key === 'Tab') select(step(sheet,anchor, 0, direction))
    else if (key === 'Enter') select(step(sheet,anchor, direction, 0))
    else if (key === 'Home') select({ r: ctrl ? 0 : base.r, c: 0 }, shiftKey)
    else if (key === 'End') select({ r: ctrl ? ROWS - 1 : base.r, c: COLS - 1 }, shiftKey)
    else if (key === 'PageDown' || key === 'PageUp') {
      const jump = Math.max(1, Math.floor((view.h - header) / height))
      select({ r: Math.min(ROWS - 1, Math.max(0, base.r + (key === 'PageDown' ? jump : -jump))), c: base.c }, shiftKey)
    } else if (ctrl && key.toLowerCase() === 'a') select({ r: 0, c: 0 }, false, { r: ROWS - 1, c: COLS - 1 }, true)
    else if (key === 'Escape') select(anchor)
    else if (key === 'F2') begin('cell')
    else if (key === 'Delete' || key === 'Backspace') dispatch({ type: 'clear', range })
    else if (!ctrl && key.length === 1) begin('cell', key)
    else return
    e.preventDefault()
  }

  const visibleRows = span(Math.floor(view.y / height), Math.ceil(view.h / height) + 1, ROWS)
  const visibleCols = span(Math.floor(view.x / width), Math.ceil(view.w / width) + 1, COLS)
  // Keep a merged cell's origin rendered when only its trailing edge is visible.
  const lastRow = visibleRows.at(-1), lastCol = visibleCols.at(-1)
  for (const m of sheet.merges ?? []) {
    if (m.bottom >= visibleRows[0] && m.top < visibleRows[0] && m.left <= lastCol && m.right >= visibleCols[0]) visibleRows.push(m.top)
    if (m.right >= visibleCols[0] && m.left < visibleCols[0] && m.top <= lastRow && m.bottom >= visibleRows[0]) visibleCols.push(m.left)
  }
  const inRow = r => r >= range.top && r <= range.bottom
  const inCol = c => c >= range.left && c <= range.right
  const cellStyle = (r, c) => {
    const m = mergedAt(sheet,r,c)
    return { top: header + r * height, left: gutter + c * width,
      height:m ? height*(m.bottom-m.top+1) : height, width:m ? width*(m.right-m.left+1) : width }
  }
  return <div ref={grid} role="grid" tabIndex={0} aria-label="Worksheet" aria-rowcount={ROWS} aria-colcount={COLS}
    aria-activedescendant={'cell-' + address(anchor)} onKeyDown={keyDown}
    onCopy={e => { if (e.target === grid.current) tools.copy(e) }}
    onPaste={e => {
      if (e.target !== grid.current) return
      e.preventDefault()
      tools.paste(e.clipboardData.getData('text/plain'))
    }}
    onPointerUp={finishDrag} onPointerCancel={() => { dragging.current = false; filling.current = false }}
    className="sheet-grid relative min-h-0 flex-1 overflow-auto select-none bg-white"
    style={{ fontSize: 14 * zoom }}>
    <div className="relative" style={{ width: gutter + COLS * width, height: header + ROWS * height }}>
      {[...new Set(visibleRows)].map(r => <div key={r} role="row" aria-rowindex={r + 1}>
        <div className="axis" role="rowheader" data-on={inRow(r)}
          style={{ top: header + r * height, left: view.x, width: gutter, height }}
          onClick={() => select({ r, c: 0 }, false, { r, c: COLS - 1 }, true)}>{r + 1}</div>
        {[...new Set(visibleCols)].map(c => {
          const point = { r, c }
          const raw = read(rows, point)
          const computed = results?.[r]?.[c]
          const merged = mergedAt(sheet,r,c)
          if (merged && (merged.top !== r || merged.left !== c)) return null
          const style = styleAt(sheet,r,c)
          const fill = style.condition && matches(computed ?? raw,style.condition) ? style.condition.color : style.fill
          const value = display(raw,computed,show,style.format)
          const numeric = typeof (computed ?? literal(raw)) === 'number'
          const tint = colors.find(b => r >= b.top && r <= b.bottom && c >= b.left && c <= b.right)?.color
          const current = r === anchor.r && c === anchor.c
          const id = address(point)
          return <div role="gridcell" id={'cell-' + id} key={c} aria-colindex={c + 1}
            aria-selected={inCol(c) && inRow(r)} aria-label={id + ' ' + value}
            className="data-cell" data-current={current}
            style={{ ...cellStyle(r, c), ...appearance(style,numeric,zoom), backgroundColor: tint ? tint + '22' : fill,
              boxShadow: tint && 'inset 0 0 0 1px ' + tint }}
            onPointerDown={e => {
              if (e.button !== 0) return
              dragging.current = e.pointerType === 'mouse'
              if (!pick(e, point, false)) select(point, e.shiftKey)
            }}
            onPointerEnter={e => { if (dragging.current && e.buttons === 1 && !pick(e, point, true)) select(point, true) }}
            onDoubleClick={() => begin('cell')}>{value}</div>
        })}
      </div>)}
      {!edit && !tools.merged && <div className="fill-grip" title="Drag down or right to fill"
        style={{ top:header+(range.bottom+1)*height-5, left:gutter+(range.right+1)*width-5 }}
        onPointerDown={e => {
          e.preventDefault()
          filling.current = true
          e.currentTarget.setPointerCapture(e.pointerId)
        }} />}
      {edit?.source === 'cell' && <input ref={activeEditor} aria-label="Edit cell" className="cell-editor" autoFocus
        style={cellStyle(anchor.r, anchor.c)} {...editor} />}
      {[...new Set(visibleCols)].map(c => <div className="axis" key={c} role="columnheader" data-on={inCol(c)}
        style={{ left: gutter + c * width, top: view.y, width, height: header }}
        onClick={() => select({ r: 0, c }, false, { r: ROWS - 1, c }, true)}>{column(c)}</div>)}
      <div className="axis" style={{ top: view.y, left: view.x, width: gutter, height: header }}>#</div>
    </div>
  </div>
}
