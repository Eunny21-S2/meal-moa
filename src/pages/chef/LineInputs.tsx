import { useRef, type KeyboardEvent } from 'react'
import css from './Chef.module.css'

/** 한 칸에 하나씩 세로로 적는 입력. Enter를 누르면 다음 칸으로 넘어간다. */
export function LineInputs({ label, lines, onChange }: { label: string; lines: string[]; onChange: (lines: string[]) => void }) {
  const list = useRef<HTMLOListElement>(null)
  const adding = useRef(false)
  const add = () => { adding.current = true; onChange([...lines, '']) }
  const onEnter = (e: KeyboardEvent, i: number) => {
    // 한글 조합 중에 누른 Enter는 글자 확정이므로 넘어가지 않는다.
    if (e.key !== 'Enter' || e.nativeEvent.isComposing) return
    e.preventDefault()
    if (i === lines.length - 1) add()
    else list.current?.querySelectorAll('input')[i + 1]?.focus()
  }
  return (
    <>
      <ol ref={list} className={css.lines}>
        {lines.map((line, i) => (
          <li key={i}>
            <input value={line} maxLength={30} aria-label={`${label} ${i + 1}`} placeholder={`${label} ${i + 1}`}
              autoFocus={adding.current} enterKeyHint="next" onKeyDown={(e) => onEnter(e, i)}
              onChange={(e) => onChange(lines.map((old, n) => (n === i ? e.target.value : old)))} />
            <button type="button" className="btn" aria-label={`${label} ${i + 1} 칸 삭제`} disabled={lines.length === 1}
              onClick={() => onChange(lines.filter((_, n) => n !== i))}>✕</button>
          </li>
        ))}
      </ol>
      <button type="button" className={`btn ${css.addLine}`} aria-label={`${label} 칸 추가`} onClick={add}>+ 칸 추가</button>
    </>
  )
}

/** 빈 칸과 중복을 뺀 내용 */
export const cleanLines = (lines: string[]) => [...new Set(lines.map((line) => line.trim()).filter(Boolean))]
