export function permitsEdit(previous, next, mode) {
  if (mode === 'full') return true
  if (mode === 'none') return next.startsWith(previous)
  const boundary = previous.search(/\S*$/u)
  return next.startsWith(previous.slice(0, boundary))
}
