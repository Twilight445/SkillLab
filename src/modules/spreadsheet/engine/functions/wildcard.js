// Match Excel wildcards without converting user input into a regular expression.
export function wildcard(pattern) {
  const tokens = pattern.toUpperCase().match(/~[?*~]|./gsu) ?? []
  return value => {
    const chars = [...value.toUpperCase()]
    let i=0, j=0, star=-1, retry=0
    while (i < chars.length) {
      const token = tokens[j]
      if (token === '*') {
        star = j++
        retry = i
      } else if (token === '?' || (token?.length === 2 && token[0] === '~' ? token[1] : token) === chars[i]) {
        i++
        j++
      } else if (star >= 0) {
        j = star+1
        i = ++retry
      } else return false
    }
    while (tokens[j] === '*') j++
    return j === tokens.length
  }
}
