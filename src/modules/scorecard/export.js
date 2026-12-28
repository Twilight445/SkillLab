import { describe,diagnostic } from './report.js'

function download(blob,result,extension) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = 'examlab-'+result.type+'-'+new Date(result.completedAt).toISOString().replaceAll(':','-')+'.'+extension
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(link.href),30000)
}

export function exportDiagnosticJson(result) {
  const json = JSON.stringify(diagnostic(result),null,2)
  download(new Blob([json],{type:'application/json'}),result,'json')
}

export async function downloadScorecardPng(result,preset) {
  const report = describe(result,preset)
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  const ink = '#21211e'
  const font = '24px "Segoe UI", Arial, sans-serif'
  ctx.font = font
  function wrap(text) {
    const lines = []
    let line = ''
    for (const word of String(text).split(' ')) {
      const next = line ? line+' '+word : word
      if (line && ctx.measureText(next).width > 740) {
        lines.push(line)
        line = word
      } else line = next
    }
    return [...lines,line]
  }
  const rows = report.details.map(([label,value]) => [label,wrap(value)])
  if (report.keys) rows.push(['Weak keys',wrap(report.keys)])
  const height = 360 + rows.reduce((sum,[,lines]) => sum + 28 + lines.length*32,0)
  canvas.width = 1100
  canvas.height = height
  function rect(x,y,w,h,color) {
    ctx.fillStyle = color
    ctx.fillRect(x,y,w,h)
  }
  function text(value,x,y,style=font,color=ink,width=990) {
    ctx.fillStyle = color
    ctx.font = style
    ctx.fillText(value,x,y,width)
  }
  rect(0,0,1100,height,'#fffdf6')
  rect(0,0,1100,90,'#ffda62')
  text('Odisha ExamLab',50,57,'bold 36px Arial')
  text(report.skill+'   /   Scorecard',760,55,'bold 25px Arial',ink,290)
  text(report.title,50,150,'bold 42px Arial')
  text(report.date,50,190,font,'#525252')
  rect(50,213,1000,70,'#e4ddff')
  text(report.outcome,70,258,'bold 30px Arial')
  if (report.targets) text(report.targets,470,256,'22px Arial',ink,555)
  let y = 300
  for (const [label,lines] of rows) {
    const color = label === 'Review' ? '#964600' : label === 'Done' ? '#096341' : ink
    text(label,55,y+38,'bold 23px Arial',color,215)
    lines.forEach((line,i) => text(line,290,y+38+i*32,font,ink,750))
    y += 28 + lines.length*32
    rect(50,y,1000,1,'#cecdc6')
  }
  text('Unofficial practice result',50,height-20,'20px Arial','#525252')
  const blob = await new Promise(resolve => canvas.toBlob(resolve,'image/png'))
  if (!blob) throw Error('Could not create scorecard image.')
  download(blob,result,'png')
}
