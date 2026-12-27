export default function FunctionHelp({ suggestions, accept, selected }) {
  const { options, hint } = suggestions
  if (!hint) return null
  return <div className="border-t border-slate-300 bg-emerald-50 px-3 py-1 text-sm" onPointerDown={e => e.preventDefault()}>
    {!!options.length && <div className="flex gap-1 overflow-x-auto">
      {options.map((name,i) => <button key={name} aria-pressed={i===selected}
        className="rounded aria-pressed:bg-emerald-800 aria-pressed:text-white"
        onClick={() => accept(name)}>{name}</button>)}
    </div>}
    <span className="font-mono font-bold">{hint.name}({hint.signature})</span> · {hint.help}
  </div>
}
