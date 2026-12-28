export function createDeck(task) {
  return { slides:task.slides, index:0, theme:'Sunset' }
}

export function editDeck(deck, action) {
  const { slides,index } = deck
  const next = slides.slice()
  switch (action.type) {
    case 'change':
      next[index] = { ...slides[index], ...action.patch }
      return { ...deck, slides:next }
    case 'add':
      next.splice(index+1,0,{ title:'',body:'',cover:false,bullets:false })
      return { ...deck, slides:next, index:index+1 }
    case 'delete':
      if (slides.length === 1) return deck
      next.splice(index,1)
      return { ...deck, slides:next, index:Math.min(index,next.length-1) }
    case 'move': {
      const to = index + action.offset
      if (!slides[to]) return deck
      next.splice(to,0,...next.splice(index,1))
      return { ...deck, slides:next, index:to }
    }
    case 'theme': return { ...deck, theme:action.theme }
    default: return deck
  }
}

export function selfScore(task, marked) {
  const checks = task.checklist.map((label,i) => ({ label,done:marked.includes(i) }))
  return { type:'presentation', taskId:task.id, heading:task.heading, checks,
    score:checks.filter(item => item.done).length, maxScore:checks.length }
}
