export function graph() {
  const users = new Map(), sources = new Map()
  return {
    link(key, source) {
      if (!users.has(source)) users.set(source, new Set())
      if (!sources.has(key)) sources.set(key, new Set())
      users.get(source).add(key)
      sources.get(key).add(source)
    },
    invalidate(changes) {
      const affected = new Set(changes)
      for (const key of affected) {
        for (const user of users.get(key) ?? []) affected.add(user)
        for (const source of sources.get(key) ?? []) {
          users.get(source).delete(key)
          if (!users.get(source).size) users.delete(source)
        }
        sources.delete(key)
      }
      return affected
    },
  }
}
