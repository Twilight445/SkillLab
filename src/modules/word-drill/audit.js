export function audit(task, marked) {
  const checks = task.checklist.map((label, i) => ({ label, done: marked.includes(i) }))
  return {
    type: 'word', taskId: task.id, heading: task.heading, checks,
    score: checks.filter(check => check.done).length, maxScore: checks.length,
  }
}
