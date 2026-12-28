const numeric = value => String(value).trim() !== '' && Number.isFinite(Number(value))
export function matches(value, { op, target }) {
  const text = String(value).toLowerCase()
  if (op === 'blank') return text === ''
  if (op === 'contains') return text.includes(target.toLowerCase())
  if (op === 'equal') return text === target.toLowerCase()
  if (op === 'list') return target.split(',').some(item => item.trim().toLowerCase() === text)
  if (!numeric(value) || !numeric(target)) return false
  return op === 'above' ? Number(value) > Number(target) : Number(value) < Number(target)
}

export function validate(raw, rule) {
  if (rule && raw && !matches(raw,rule)) {
    const requirement = { above:'a number greater than', below:'a number less than', list:'one of' }
    throw Error('Enter ' + requirement[rule.op] + ' ' + rule.target + ' or leave the cell blank.')
  }
}
