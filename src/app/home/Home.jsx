import OfflineStatus from '../offline/OfflineStatus'
import Recent from '../recent/Recent'
import ExamPicker from '../exam-picker/ExamPicker'
import { useRef, useState } from 'react'
import desk from './desk.svg'
import Typing from '../../modules/typing/Warmup'
import Spreadsheet from '../../modules/spreadsheet/Warmup'
import WordDrill from '../../modules/word-drill/Warmup'

const skills = [
  {
    route: 'typing', title: 'Typing test', color: 'bg-[#dfd6ff]', Exercise: Typing,
    description: 'Test speed and accuracy in English or Odia.',
    icon: <><rect x="2" y="7" width="32" height="22" rx="4"/><path d="M8 13h1m5 0h1m5 0h1m5 0h1M8 18h1m5 0h1m5 0h1m5 0h1M12 23h12"/></>,
  },
  {
    route: 'spreadsheet', title: 'Spreadsheet', color: 'bg-[#bdebd1]', Exercise: Spreadsheet,
    description: 'Practise formulas and formatting in an unscored workbook.',
    icon: <><rect x="4" y="4" width="28" height="28" rx="3"/><path d="M4 13h28M4 22h28M14 13v19M23 13v19"/></>,
  },
  {
    route: 'word', title: 'Word', color: 'bg-[#c8e2ff]', Exercise: WordDrill,
    description: 'Format a notice or meeting minutes and check your work.',
    icon: <path d="M7 3h15l8 8v22H7zM22 3v9h8M13 18h11M13 23h11M13 28h6"/>,
  },
  {
    route: 'presentation', title: 'PowerPoint', color: 'bg-[#ffcbb0]',
    description: 'Build and present a slide show about Chilika Lake.',
    icon: <path d="M2 4h32M5 4v21h26V4M18 25v5m-6 4 6-4 6 4M10 19l6-7 5 4 5-6"/>,
  },
]

function SkillCard({ route, title, color, Exercise, description, icon }) {
  const dialog = useRef(null)
  const [open, setOpen] = useState(false)
  return <>
    <article className={'panel card flex flex-col p-5 ' + color}>
      <a className="flex-1" href={'#'+route} aria-label={'Open '+title}>
        <div className="flex items-center justify-between">
          <svg width="40" height="40" viewBox="0 0 36 36" fill="none" stroke="currentColor"
            strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icon}</svg>
          <span className="circle bg-white text-2xl" aria-hidden="true">→</span>
        </div>
        <h3 className="mt-4 text-2xl font-bold tracking-tight">{title}</h3>
        <p className="mt-1 text-[15px] leading-snug">{description}</p>
      </a>
      <div className="mt-4 border-t border-black/25 pt-3 text-sm font-bold">
        {Exercise ? <button className="underline underline-offset-4" aria-label={title+' warm-up'}
          onClick={() => { setOpen(true); dialog.current.showModal() }} aria-haspopup="dialog">Try warm-up</button>
          : <span>3-slide assignment</span>}
      </div>
    </article>
    {Exercise && <dialog ref={dialog} aria-label={title} onClose={() => setOpen(false)}>
      <div className="flex items-center justify-between gap-2">
        <h2>{title}</h2>
        <form method="dialog"><button className="circle" aria-label="Close">×</button></form>
      </div>
      {open && <Exercise />}
    </dialog>}
  </>
}

export default function Home({ history = [] }) {
  return <>
    <section className="panel flex items-center justify-between bg-[#ffda62] px-6 py-6 md:px-10">
      <div>
        <div className="text-xs font-bold uppercase tracking-[.15em]">Odisha competitive exams</div>
        <h1 className="mt-3 text-[clamp(2.5rem,5.1vw,4.25rem)] leading-[1.08] font-black tracking-[-.055em]">Skill test practice</h1>
        <p className="mt-2 max-w-lg sm:text-lg">Build your computer skills for OSSC, OSSSC, OPSC and Odisha High Court exams.</p>
        <ExamPicker />
      </div>
      <img src={desk} alt="" className="hidden w-[40%] md:block" />
    </section>
    <div className="mt-10 mb-5 flex flex-wrap gap-3 items-center justify-between">
      <h2>Choose a skill</h2>
      <OfflineStatus />
    </div>
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {skills.map(skill => <SkillCard key={skill.title} {...skill} />)}
    </div>
    <Recent history={history} />
  </>
}
