import { findPreset, GENERAL_PRESET } from '../../data/presets.js'

export function supported(item) {
  if (!item || !Number.isFinite(Date.parse(item.completedAt))) return false
  if (item.type === 'typing') return Array.isArray(item.weakKeys) &&
    item.weakKeys.every(entry => typeof entry?.key === 'string' && Number.isFinite(entry.count)) &&
    [item.netWpm,item.grossWpm,item.accuracy,item.fullMistakes,item.halfMistakes,
      item.skippedWords,item.extraWords,item.durationSec].every(Number.isFinite)
  return ['word','presentation'].includes(item.type) && typeof item.heading === 'string' &&
    Number.isFinite(item.score) && Number.isFinite(item.maxScore) && Array.isArray(item.checks) &&
    item.checks.every(check => typeof check?.label === 'string' && typeof check.done === 'boolean')
}

export function describe(result, preset = findPreset(result.examId) ?? GENERAL_PRESET) {
  const date = new Date(result.completedAt).toLocaleString()
  if (result.type !== 'typing') {
    const skill = result.type === 'word' ? 'Word' : 'PowerPoint'
    return {
      skill, date, title:result.heading,
      outcome:'Self-assessed score '+result.score+' / '+result.maxScore,
      details:result.checks.map(({done,label}) => [done ? 'Done' : 'Review',label]),
    }
  }
  const keys = result.weakKeys.slice(0,10).map(({key,count}) => key+' × '+count).join(', ') || 'None'
  return {
    skill:'Typing', date, title:preset.name,
    outcome:result.passed ? 'Practice targets met' : 'Practice targets not met',
    targets:'Targets of '+preset.minWpm+' net WPM and '+preset.minAccuracy+'% accuracy',
    keys,
    details:[
      ['Net WPM',result.netWpm], ['Gross WPM',result.grossWpm], ['Accuracy',result.accuracy+'%'],
      ['Full mistakes',result.fullMistakes], ['Half mistakes',result.halfMistakes],
      ['Skipped words',result.skippedWords], ['Extra words',result.extraWords],
      ['Duration',result.durationSec / 60+' min'],
    ],
  }
}

export function diagnostic(result) {
  const { type,completedAt } = result
  if (type === 'typing') {
    const { examId,language,durationSec,netWpm,grossWpm,accuracy,fullMistakes,halfMistakes,
      skippedWords,extraWords,weakKeys,passed } = result
    return { type,completedAt,examId,language,durationSec,netWpm,grossWpm,accuracy,fullMistakes,
      halfMistakes,skippedWords,extraWords,weakKeys:weakKeys.map(({key,count}) => ({key,count})),passed }
  }
  const { taskId,heading,score,maxScore,checks } = result
  return { type,completedAt,taskId,heading,score,maxScore,checks:checks.map(({label,done}) => ({label,done})) }
}
