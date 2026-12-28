export const titles = {
  home:'Practice', typing:'Timed typing', spreadsheet:'Workbook',
  word:'Word practice', presentation:'PowerPoint practice', scorecard:'Scorecard',
}

export function destination(hash) {
  const match = /^#scorecard\/([1-9]\d*)$/.exec(hash)
  if (match && Number.isSafeInteger(Number(match[1]))) {
    return { route:'scorecard', attempt:Number(match[1])-1 }
  }
  const name = hash.slice(1)
  return { route:Object.hasOwn(titles,name) ? name : 'home', attempt:null }
}

export const warnings = {
  typing:'Exit this test and discard your typing?',
  spreadsheet:'Leave practice and discard your workbook?',
  word:'Leave Word and discard this document and checklist?',
  presentation:'Discard your slides and checklist?',
}
