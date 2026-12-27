import { useLayoutEffect, useRef, useState } from 'react'
import { ROWS, COLS, address, column, read, move } from '../workbook/model'

const arrows = { ArrowDown: [1, 0], ArrowUp: [-1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }
const gutter = 54
const header = 29
const span = (start, size, limit) => Array.from({ length: Math.min(size, limit - start) }, (_, i) => start + i)

export default function Grid({ grid, rows, anchor, reveal: end, range, select, begin, edit, editor, zoom, dispatch, results, show, colors, pick, activeEditor }) {
  const [view, setView] = useState({ x: 0, y: 0, w: 0, h: 0 })
  const dragging = useRef(false)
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
    if (arrows[key]) select(move(rows, base, ...arrows[key], ctrl), shiftKey)
    else if (key === 'Tab') select(move(rows, anchor, 0, direction))
    else if (key === 'Enter') select(move(rows, anchor, direction, 0))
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
  const inRow = r => r >= range.top && r <= range.bottom
  const inCol = c => c >= range.left && c <= range.right
  const cellStyle = (r, c) => ({ top: header + r * height, left: gutter + c * width, height, width })
  return <div ref={grid} role="grid" tabIndex={0} aria-label="Worksheet" aria-rowcount={ROWS} aria-colcount={COLS}
    aria-activedescendant={'cell-' + address(anchor)} onKeyDown={keyDown}
    onPointerUp={() => { dragging.current = false }} onPointerCancel={() => { dragging.current = false }}
    className="sheet-grid relative min-h-0 flex-1 overflow-auto select-none bg-white"
    style={{ fontSize: 14 * zoom }}>
    <div className="relative" style={{ width: gutter + COLS * width, height: header + ROWS * height }}>
      {visibleRows.map(r => <div key={r} role="row" aria-rowindex={r + 1}>
        <div className="axis" role="rowheader" data-on={inRow(r)}
          style={{ top: header + r * height, left: view.x, width: gutter, height }}
          onClick={() => select({ r, c: 0 }, false, { r, c: COLS - 1 }, true)}>{r + 1}</div>
        {visibleCols.map(c => {
          const point = { r, c }
          const raw = read(rows, point)
          const computed = results?.[r]?.[c]
          const value = show || !raw.startsWith('=') ? raw : computed === undefined ? '…'
            : typeof computed === 'boolean' ? String(computed).toUpperCase()
            : typeof computed === 'number' ? String(Number(computed.toPrecision(12))) : computed
          const tint = colors.find(b => r >= b.top && r <= b.bottom && c >= b.left && c <= b.right)?.color
          const current = r === anchor.r && c === anchor.c
          const id = address(point)
          return <div role="gridcell" id={'cell-' + id} key={c} aria-colindex={c + 1}
            aria-selected={inCol(c) && inRow(r)} aria-label={id + ' ' + value}
            className="data-cell" data-current={current}
            style={{ ...cellStyle(r, c), backgroundColor: tint && tint + '22',
              boxShadow: tint && 'inset 0 0 0 1px ' + tint, textAlign: value.trim() && Number.isFinite(Number(value)) ? 'right' : 'left' }}
            onPointerDown={e => {
              if (e.button !== 0) return
              dragging.current = e.pointerType === 'mouse'
              if (!pick(e, point, false)) select(point, e.shiftKey)
            }}
            onPointerEnter={e => { if (dragging.current && e.buttons === 1 && !pick(e, point, true)) select(point, true) }}
            onDoubleClick={() => begin('cell')}>{value}</div>
        })}
      </div>)}
      {edit?.source === 'cell' && <input ref={activeEditor} aria-label="Edit cell" className="cell-editor" autoFocus
        style={cellStyle(anchor.r, anchor.c)} {...editor} />}
      {visibleCols.map(c => <div className="axis" key={c} role="columnheader" data-on={inCol(c)}
        style={{ left: gutter + c * width, top: view.y, width, height: header }}
        onClick={() => select({ r: 0, c }, false, { r: ROWS - 1, c }, true)}>{column(c)}</div>)}
      <div className="axis" style={{ top: view.y, left: view.x, width: gutter, height: header }}>#</div>
    </div>
  </div>
}
