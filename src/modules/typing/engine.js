const segmenter = new Intl.Segmenter('und', { granularity: 'grapheme' })
const split = text => Array.from(segmenter.segment(text), part => part.segment)
const words = text => text.match(/\S+/gu) ?? []
const plain = word => word.toLowerCase().replace(/\p{P}/gu, '')
const round = value => Math.round(value * 100) / 100

// Align the entire attempt to a prefix of the reference. Only the suffix is free.
// Keep two cost rows and a byte per cell for the traceback.
function align(reference, typed, visit, prefix) {
  const width = reference.length + 1
  const steps = new Uint8Array(width * (typed.length + 1))
  const keys = prefix ? reference.map(plain) : []
  // Break equal-cost ties by retaining more exact matches. The bonus for
  // all matches together is smaller than a single half mistake.
  const unit = typed.length + 1
  let prev = Float64Array.from({ length: width }, (_, i) => i * 2 * unit)
  let row = new Float64Array(width)
  for (let i = 1; i <= typed.length; i++) {
    row[0] = i * 2 * unit
    const actual = typed[i - 1]
    const key = prefix && plain(actual)
    for (let j = 1; j < width; j++) {
      const penalty = actual === reference[j - 1] ? 0 : prefix && key === keys[j - 1] ? 1 : 2
      const replace = prev[j - 1] + (penalty ? penalty * unit : -1)
      const skip = row[j - 1] + 2 * unit
      const insert = prev[j] + 2 * unit
      const best = Math.min(replace, skip, insert)
      row[j] = best
      steps[i * width + j] = best === replace ? penalty : best === skip ? 3 : 4
    }
    ;[prev, row] = [row, prev]
  }

  let j = reference.length
  if (prefix) {
    j = Math.min(typed.length, reference.length)
    for (let k = 0; k < width; k++) {
      if (prev[k] < prev[j]) j = k
    }
  }
  let i = typed.length
  while (i || j) {
    const step = !i ? 3 : !j ? 4 : steps[i * width + j]
    if (step) visit(step, reference[j - 1], typed[i - 1])
    if (step !== 3) i--
    if (step !== 4) j--
  }
}

export function evaluateTyping({ referenceText, typedText, durationSec, preset }) {
  if (!Number.isFinite(durationSec) || durationSec <= 0) throw new RangeError('Invalid duration')
  const reference = words(referenceText.normalize('NFC'))
  const attempt = typedText.normalize('NFC')
  const typed = words(attempt)
  let fullMistakes = 0, halfMistakes = 0, skippedWords = 0, extraWords = 0
  const frequencies = new Map()
  align(reference, typed, (step, expected, actual) => {
    if (step === 1) halfMistakes++
    else fullMistakes++
    if (step === 3) skippedWords++
    else if (step === 4) extraWords++
    else {
      align(split(expected), split(actual), (edit, target, entered) => {
        const key = edit === 4 ? entered : target
        frequencies.set(key, (frequencies.get(key) ?? 0) + 1)
      }, false)
    }
  }, true)

  const errors = fullMistakes + halfMistakes / 2
  const total = typed.length + skippedWords
  const accuracy = total ? 100 * (total - errors) / total : 0
  const minutes = durationSec / 60
  const gross = split(typed.join(' ')).length / 5 / minutes
  const net = Math.max(0, gross - errors / minutes)
  const weakKeys = [...frequencies].sort((a, b) => b[1] - a[1]).map(([key, count]) => ({ key, count }))
  return {
    grossWpm: round(gross), netWpm: round(net), accuracy: round(accuracy),
    fullMistakes, halfMistakes, skippedWords, extraWords, weakKeys,
    passed: total > 0 && net >= preset.minWpm && accuracy >= preset.minAccuracy,
  }
}
