import { useState } from 'react'
import { styleAt, intersects, contains } from '../formatting/cells'
import { copyRange, changeRange, fromText, pasteBox } from '../clipboard/range'
import { restructure } from '../workbook/structure'

export function useTools({ sheet, book, anchor, range, command, select }) {
  const [clipboard, setClipboard] = useState(null)
  const [notice, setNotice] = useState('')
  const style = styleAt(sheet,anchor.r,anchor.c)
  const merges = sheet.merges ?? []
  const merged = merges.some(m => intersects(m,range))
  function run(fn) {
    try { setNotice(''); fn() }
    catch (error) { setNotice(error.message) }
  }
  function apply(updated) {
    command({ type:'batch', sheets:book.sheets.map(s => s === sheet ? updated : s) })
  }
  function format(patch) {
    run(() => apply(changeRange(sheet,range,{ patch })))
  }
  function merge() {
    run(() => {
      if (merged) {
        apply({ ...sheet, merges:merges.filter(m => !intersects(m,range)) })
        return
      }
      const { top,bottom,left,right } = range
      if (top === bottom && left === right) throw Error('Select two or more cells to merge.')
      for (const r in sheet.rows) for (const c in sheet.rows[r]) {
        if (contains(range,+r,+c) && (+r !== top || +c !== left)) throw Error('Keep data only in the top-left cell before merging.')
      }
      apply({ ...sheet, merges:[...merges,range] })
      select({ r:top,c:left })
    })
  }
  function copy(event) {
    run(() => {
      const cells = copyRange(sheet,range)
      const text = cells.map(row => row.map(item => item.raw).join('\t')).join('\n')
      setClipboard({ cells,text })
      if (event) {
        event.preventDefault()
        event.clipboardData.setData('text/plain', text)
      }
      setNotice('Copied. Select the destination and paste.')
    })
  }
  function paste(text) {
    run(() => {
      const cells = text && text !== clipboard?.text ? fromText(text) : clipboard?.cells
      if (!cells) return
      const box = pasteBox(cells,anchor)
      apply(changeRange(sheet,box,{ cells }))
      select(anchor,false,{ r:box.bottom,c:box.right },true)
    })
  }
  function fill(direction, target) {
    run(() => {
      const down = direction === 'down'
      const { top,left,bottom,right } = range
      const seed = target ? range : { top,left,bottom:down ? top : bottom,right:down ? right : left }
      const dest = { ...range, top:down ? seed.bottom+1 : top, left:down ? left : seed.right+1,
        bottom:down && target ? target.r : bottom, right:!down && target ? target.c : right }
      if (dest.top > dest.bottom || dest.left > dest.right) throw Error('Extend the selection down or right to fill.')
      apply(changeRange(sheet,dest,{ cells:copyRange(sheet,seed) }))
      select({ r:top,c:left },false,{ r:dest.bottom,c:dest.right },true)
    })
  }
  function shift(action) {
    run(() => {
      const axis = action[1], delta = action[0] === '+' ? 1 : -1
      if (delta < 0 && !window.confirm('Delete the active ' + (axis === 'r' ? 'row' : 'column') + '?')) return
      const sheets = restructure(book.sheets,sheet.id,axis,anchor[axis],delta)
      command({ type:'batch', sheets })
      setClipboard(null)
      select(anchor)
    })
  }
  function shortcut(key) {
    const prop = { b:'bold', i:'italic', u:'underline' }[key]
    if (prop) format({ [prop]:!style[prop] })
    else if (key === 'd' || key === 'r') fill(key === 'd' ? 'down' : 'right')
    else return false
    return true
  }
  return { apply, setNotice, style, format, merge, merged, copy, paste, fill, shift, shortcut, notice, copied:!!clipboard }
}
