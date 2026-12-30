import { useEffect, useRef, useState } from 'react'
import { useDemo } from '../../app/DemoContext'
import { Avatar } from '../../components/Avatar'
import { shortDate } from '../../lib/date'
import { POST_DAILY_LIMIT, POST_MAX_LENGTH, textLength } from '../../lib/mealRules'
import { POST_COLORS } from '../../mocks/data'
import type { GuestPost } from '../../types'
import css from './GuestbookPage.module.css'

export function GuestbookPage() {
  const { posts, me, postsToday, findEmployee, addPost, editPost } = useDemo()
  const [editing, setEditing] = useState<GuestPost | 'new' | null>(null)
  const left = Math.max(0, POST_DAILY_LIMIT - postsToday)

  return (
    <div className="stack">
      <div className="row between">
        <h1>방명록</h1>
        <button className="btn primary" type="button" disabled={left === 0} onClick={() => setEditing('new')}>글 남기기</button>
      </div>
      <p className={`soft edge ${css.left}`} role="status">
        {left > 0 ? `오늘 ${left}개 더 쓸 수 있어요.` : `오늘 쓸 수 있는 ${POST_DAILY_LIMIT}개를 모두 썼어요. 내일 다시 쓸 수 있습니다.`}
      </p>
      <ul className={css.grid}>
        {posts.map((p) => {
          const author = findEmployee(p.authorId)
          return (
            <li key={p.id} className={css.note} style={{ background: p.color }}>
              <p className={css.text}>{p.text}</p>
              <div className={css.foot}>
                <Avatar id={author?.profileId ?? ''} size={28} />
                <span><b>{author?.name}</b><br />{shortDate(p.createdOn)}{p.edited && ' · 수정됨'}</span>
                {p.authorId === me.id && <button type="button" onClick={() => setEditing(p)} aria-label={`"${p.text}" 수정`}>수정</button>}
              </div>
            </li>
          )
        })}
      </ul>
      {editing && (
        <NoteDialog post={editing === 'new' ? undefined : editing} onClose={() => setEditing(null)}
          onSave={(text, color) => {
            if (editing === 'new') addPost(text, color)
            else editPost(editing.id, text, color)
            setEditing(null)
          }} />
      )}
    </div>
  )
}

function NoteDialog({ post, onSave, onClose }: {
  post?: GuestPost
  onSave: (text: string, color: string) => void
  onClose: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const [text, setText] = useState(post?.text ?? '')
  const [color, setColor] = useState(post?.color ?? POST_COLORS[0].value)
  const length = textLength(text.trim())
  const over = length > POST_MAX_LENGTH
  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  return (
    <dialog ref={ref} className={css.dialog} aria-labelledby="note-title" onCancel={(e) => { e.preventDefault(); onClose() }}>
      <form className="stack" onSubmit={(e) => { e.preventDefault(); onSave(text, color) }}>
        <h2 id="note-title">{post ? '글 수정' : '글 남기기'}</h2>
        <textarea autoFocus aria-label="내용" aria-describedby="note-count" rows={5} value={text}
          style={{ background: color }} onChange={(e) => setText(e.target.value)} />
        <p id="note-count" className={`small ${over ? css.over : 'soft'}`}>{length}/{POST_MAX_LENGTH}자{over && ' · 글자 수를 줄여 주세요'}</p>
        <fieldset className={css.colors}>
          <legend>포스트잇 색상</legend>
          {POST_COLORS.map((c) => (
            <label key={c.value} style={{ background: c.value }}>
              <input type="radio" name="color" checked={color === c.value} onChange={() => setColor(c.value)} aria-label={c.name} />
            </label>
          ))}
        </fieldset>
        <div className="row">
          <button className="btn primary" disabled={length === 0 || over}>{post ? '수정하기' : '남기기'}</button>
          <button className="btn" type="button" onClick={onClose}>닫기</button>
        </div>
      </form>
    </dialog>
  )
}
