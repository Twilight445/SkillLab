import { useEffect, useRef, useState } from 'react'
import { Bold, Italic, Underline, AlignLeft, AlignCenter, AlignRight, AlignJustify, List, ListOrdered, Undo2, Redo2 } from 'lucide-react'

const groups = [
  ['History', ['undo','Undo',Undo2], ['redo','Redo',Redo2]],
  ['Font', ['bold','Bold',Bold], ['italic','Italic',Italic], ['underline','Underline',Underline]],
  ['Paragraph', ['justifyLeft','Align left',AlignLeft], ['justifyCenter','Center',AlignCenter],
    ['justifyRight','Align right',AlignRight], ['justifyFull','Justify',AlignJustify]],
  ['Lists', ['insertUnorderedList','Bullets',List], ['insertOrderedList','Numbering',ListOrdered]],
]

export default function Editor({ task, changed }) {
  const paper = useRef(null)
  const saved = useRef(null)
  const [pressed,setPressed] = useState([])
  const [words,setWords] = useState(0)
  useEffect(() => {
    const page = paper.current
    page.replaceChildren(...[task.heading,...task.paragraphs].map(line => {
      const paragraph = document.createElement('p')
      paragraph.textContent = line
      return paragraph
    }))
    setWords(page.innerText.trim().split(/\s+/).length)
    function track() {
      const selection = window.getSelection()
      if (!selection.rangeCount || !page.contains(selection.getRangeAt(0).commonAncestorContainer)) return
      saved.current = selection.getRangeAt(0).cloneRange()
      setPressed(groups.slice(1).flatMap(([, ...buttons]) =>
        buttons.filter(([command]) => document.queryCommandState(command)).map(([command]) => command)))
    }
    document.addEventListener('selectionchange',track)
    return () => document.removeEventListener('selectionchange',track)
  }, [task])

  function run(command) {
    const range = saved.current
    paper.current.focus({ preventScroll:true })
    const selection = window.getSelection()
    if (range && paper.current.contains(range.commonAncestorContainer)) {
      selection.removeAllRanges()
      selection.addRange(range)
    }
    // Use the browser's editing history for both typing and formatting.
    document.execCommand(command)
  }

  return <>
    <div className="word-tools">
      {groups.map(([group,...buttons]) => <div role="group" aria-label={group} key={group}>
        {buttons.map(([cmd,label,Icon]) => <button key={cmd} type="button" aria-label={label} title={label}
          aria-pressed={group === 'History' ? undefined : pressed.includes(cmd)}
          onMouseDown={event => event.preventDefault()} onClick={() => run(cmd)}><Icon size={18}/></button>)}
      </div>)}
      <span>{words} {words === 1 ? 'word' : 'words'}</span>
    </div>
    <div className="word-canvas">
      <div className="word-page" ref={paper} contentEditable role="textbox" aria-multiline="true" aria-label="Practice document"
        onInput={event => {
          setWords(event.currentTarget.innerText.match(/\S+/g)?.length ?? 0)
          changed()
        }}
        onDrop={event => event.preventDefault()}
        onPaste={event => {
          event.preventDefault()
          document.execCommand('insertText',false,event.clipboardData.getData('text/plain'))
        }}/>
    </div>
  </>
}
