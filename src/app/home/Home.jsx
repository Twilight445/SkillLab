import ExamPicker from '../exam-picker/ExamPicker'
import { useRef, useState } from 'react'
import desk from './desk.svg'
import Typing from '../../modules/typing/Warmup'
import Spreadsheet from '../../modules/spreadsheet/Warmup'
import WordDrill from '../../modules/word-drill/Warmup'

const skills = [
  {
    title: 'Typing test', color: 'bg-[#dfd6ff]', Exercise: Typing,
    description: 'Practice accuracy and punctuation with a short passage.',
    icon: <><rect x="2" y="7" width="32" height="22" rx="4"/><path d="M8 13h1m5 0h1m5 0h1m5 0h1M8 18h1m5 0h1m5 0h1m5 0h1M12 23h12"/></>,
  },
  {
    title: 'Spreadsheet', color: 'bg-[#bdebd1]', Exercise: Spreadsheet,
    description: 'Work with cell references, formulas and simple calculations.',
    icon: <><rect x="4" y="4" width="28" height="28" rx="3"/><path d="M4 13h28M4 22h28M14 13v19M23 13v19"/></>,
  },
  {
    title: 'Word processing', color: 'bg-[#ffcbb0]', Exercise: WordDrill,
    description: 'Practice formatting headings and aligning text in a document.',
    icon: <path d="M7 3h15l8 8v22H7zM22 3v9h8M13 18h11M13 23h11M13 28h6"/>,
  },
]

function SkillCard({ title, color, Exercise, description, icon }) {
  const dialog = useRef(null)
  const [open, setOpen] = useState(false)
  return <>
    <button className={'panel card flex flex-col items-start p-7 text-left ' + color}
      onClick={() => { setOpen(true); dialog.current.showModal() }} aria-haspopup="dialog">
      <svg width="46" height="46" viewBox="0 0 36 36" fill="none" stroke="currentColor"
        strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icon}</svg>
      <span className="mt-5 text-[1.65rem] font-bold tracking-tight">{title}</span>
      <span className="mb-7 mt-1 leading-relaxed">{description}</span>
      <span className="mt-auto flex w-full items-center justify-between font-bold">Try warm-up
        <span className="circle bg-white text-2xl" aria-hidden="true">→</span>
      </span>
    </button>
    <dialog ref={dialog} aria-label={title} onClose={() => setOpen(false)}>
      <div className="flex items-center justify-between gap-2">
        <h2>{title}</h2>
        <form method="dialog"><button className="circle" aria-label="Close">×</button></form>
      </div>
      {open && <Exercise />}
    </dialog>
  </>
}

export default function Home() {
  return <>
    <section className="panel flex items-center justify-between bg-[#ffda62] px-7 py-8 md:px-12 md:py-4">
      <div>
        <div className="text-xs font-bold uppercase tracking-[.15em]">Odisha competitive exams</div>
        <h1 className="mt-3 text-[clamp(2.5rem,5.1vw,4.25rem)] leading-[1.08] font-black tracking-[-.055em]">Skill test practice</h1>
        <p className="max-w-lg sm:text-lg">Build your computer skills for OSSC, OSSSC, OPSC and Odisha High Court exams.</p>
        <ExamPicker />
      </div>
      <img src={desk} alt="" className="hidden w-[40%] md:block" />
    </section>
    <div className="mt-11 mb-5 flex flex-wrap gap-4 items-center justify-between">
      <h2>Choose a skill</h2>
      <div className="flex flex-wrap gap-3">
        <a href="#presentation" className="rounded-lg bg-orange-800 px-4 py-3 font-bold text-white hover:underline">Open PowerPoint →</a>
        <a href="#word" className="rounded-lg bg-blue-800 px-4 py-3 font-bold text-white hover:underline">Open Word →</a>
        <a href="#spreadsheet" className="rounded-lg bg-emerald-900 px-4 py-3 font-bold text-white hover:underline">Open spreadsheet →</a>
      </div>
    </div>
    <div className="grid gap-6 md:grid-cols-3">
      {skills.map(skill => <SkillCard key={skill.title} {...skill} />)}
    </div>
  </>
}
