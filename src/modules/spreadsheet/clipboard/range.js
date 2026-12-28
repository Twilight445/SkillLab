import { validate } from '../data-tools/rules.js'
import { translateFormula } from '../engine/parser/references.js'
import { styleAt, intersects } from '../formatting/cells.js'
import { read, ROWS, COLS } from '../workbook/model.js'

export function checkRange(box) {
  const { top, bottom, left, right } = box
  if (top < 0 || left < 0 || bottom >= ROWS || right >= COLS) throw Error('The range extends beyond the worksheet.')
  if ((bottom-top+1)*(right-left+1) > 10000) throw Error('Select up to 10,000 cells for one operation.')
}

export function copyRange(sheet, box) {
  checkRange(box)
  if (sheet.merges?.some(m => intersects(m,box))) throw Error('Unmerge the cells before copying or filling.')
  const cells = []
  for (let r = box.top; r <= box.bottom; r++) {
    const row = []
    for (let c = box.left; c <= box.right; c++) {
      row.push({ raw: read(sheet.rows,{ r,c }), style: styleAt(sheet,r,c), r,c })
    }
    cells.push(row)
  }
  return cells
}

export function fromText(text) {
  const lines = text.replace(/\r\n?/g,'\n').replace(/\n$/,'').split('\n')
  return lines.map(line => line.split('\t').map(raw => ({ raw })))
}

export function pasteBox(cells, {r,c}) {
  return { top:r, left:c, bottom:r+cells.length-1, right:c+cells.reduce((n,row) => Math.max(n,row.length),0)-1 }
}

// Use the original selection as an immutable source, even when it overlaps the destination.
export function changeRange(sheet, box, { cells, patch, moving = false }) {
  checkRange(box)
  if (cells && sheet.merges?.some(m => intersects(m,box))) throw Error('Unmerge the destination before pasting.')
  const rows = cells ? { ...sheet.rows } : sheet.rows
  const styles = { ...sheet.styles }
  for (let r=box.top; r<=box.bottom; r++) {
    const rowStyles = { ...styles[r] }
    const row = cells && { ...rows[r] }
    for (let c=box.left; c<=box.right; c++) {
      if (patch) {
        if (patch.reset) {
          const validation = rowStyles[c]?.validation
          if (validation) rowStyles[c] = { validation }
          else delete rowStyles[c]
        }
        else rowStyles[c] = { ...rowStyles[c], ...patch }
        continue
      }
      const source = cells[(r-box.top)%cells.length]
      const item = source[(c-box.left)%source.length]
      const rule = !moving && rowStyles[c]?.validation
      if (rule) validate(item.raw,rule)
      if (item.style) rowStyles[c] = rule ? { ...item.style,validation:rule } : item.style
      if (!item.raw) delete row[c]
      else row[c] = item.r != null && item.raw.startsWith('=')
        ? translateFormula({ formula:item.raw, rowOffset:r-item.r, columnOffset:c-item.c })
        : item.raw
    }
    if (Object.keys(rowStyles).length) styles[r] = rowStyles
    else delete styles[r]
    if (cells) {
      if (Object.keys(row).length) rows[r] = row
      else delete rows[r]
    }
  }
  return { ...sheet, rows, styles }
}
