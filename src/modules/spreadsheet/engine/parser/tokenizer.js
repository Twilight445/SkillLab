import { references } from './references.js'
import { fail } from '../evaluator/errors.js'

const token = /\s+|"(?:[^"]|"")*"|#(?:REF!|VALUE!|DIV\/0!|NUM!|N\/A|NAME\?|CIRC!)|(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?|[a-z_][\w.]*|<>|>=|<=|[-+*/^%&=<>:,()]/iy

export function tokenize(text) {
  if (!text.startsWith('=') || text.length > 8192) fail()
  const refs = new Map(references(text).map(ref => [ref.start, ref]))
  const tokens = []
  for (let i = 1; i < text.length;) {
    const ref = refs.get(i)
    if (ref) {
      tokens.push(ref)
      i = ref.end
      continue
    }
    token.lastIndex = i
    const raw = token.exec(text)?.[0] ?? fail()
    i += raw.length
    if (!raw.trim()) continue
    if (raw[0] === '"') tokens.push({ value: raw.slice(1, -1).replaceAll('""', '"') })
    else if (/^[.\d]/.test(raw)) tokens.push({ value: Number(raw) })
    else tokens.push(raw.toUpperCase())
  }
  return tokens
}
