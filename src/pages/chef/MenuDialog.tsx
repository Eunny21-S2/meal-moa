import { useRef, useState, type KeyboardEvent } from 'react'
import { useDemo } from '../../app/DemoContext'
import { Dialog } from '../../components/Dialog'
import { longDate } from '../../lib/date'
import { MEAL_LABEL, mealKey } from '../../lib/mealRules'
import { menuText, shareMenu } from '../../lib/shareMenu'
import type { MealType, MenuDraft } from '../../types'
import css from './Chef.module.css'
import { PhotoPicker } from './PhotoPicker'

const BLANK = ['', '', '', '', '']
const SHARE_MESSAGE = {
  shared: '', cancelled: '',
  copied: '식단을 복사했습니다. 메신저 대화창에 붙여넣으세요.',
  failed: '자동으로 복사하지 못했습니다. 아래 내용을 직접 복사해 주세요.',
}

export function MenuDialog({ date, meal, onClose }: { date: string; meal: MealType; onClose: () => void }) {
  const { now, menus, menuDrafts, setMenuDraft, confirmMenu } = useDemo()
  const [shared, setShared] = useState<keyof typeof SHARE_MESSAGE | null>(null)
  const list = useRef<HTMLOListElement>(null)
  const adding = useRef(false)

  const menu = menus.find((m) => m.date === date && m.meal === meal)
  const past = date < now.date
  const draft: MenuDraft = menuDrafts[mealKey(date, meal)]
    ?? { lines: menu?.items ?? BLANK, comment: menu?.comment ?? '', photos: menu?.photos ?? [] }
  const { lines, photos } = draft
  const comment = draft.comment.trim()
  const items = [...new Set(lines.map((line) => line.trim()).filter(Boolean))]
  const published = menu?.status === 'published'
  const confirmed = published && items.join('\n') === menu.items.join('\n')
    && comment === (menu.comment ?? '') && photos.join('\n') === menu.photos.join('\n')

  const update = (next: Partial<MenuDraft>) => { setShared(null); setMenuDraft(date, meal, { ...draft, ...next }) }
  const change = (next: string[]) => update({ lines: next })
  const add = () => { adding.current = true; change([...lines, '']) }
  const onEnter = (e: KeyboardEvent, i: number) => {
    // 한글 조합 중에 누른 Enter는 글자 확정이므로 넘어가지 않는다.
    if (e.key !== 'Enter' || e.nativeEvent.isComposing) return
    e.preventDefault()
    if (i === lines.length - 1) add()
    else list.current?.querySelectorAll('input')[i + 1]?.focus()
  }

  return (
    <Dialog title={`${MEAL_LABEL[meal]} ${past ? '최종 메뉴 수정' : '식단 입력'}`} onClose={onClose}>
      <p className="small soft">{longDate(date)} · 한 칸에 메뉴 하나씩 입력하세요.</p>
      <ol ref={list} className={css.lines}>
        {lines.map((line, i) => (
          <li key={i}>
            <input value={line} maxLength={30} aria-label={`메뉴 ${i + 1}`} placeholder={`메뉴 ${i + 1}`}
              autoFocus={adding.current} enterKeyHint="next" onKeyDown={(e) => onEnter(e, i)}
              onChange={(e) => change(lines.map((old, n) => (n === i ? e.target.value : old)))} />
            <button type="button" className="btn" aria-label={`메뉴 ${i + 1} 칸 삭제`} disabled={lines.length === 1}
              onClick={() => change(lines.filter((_, n) => n !== i))}>✕</button>
          </li>
        ))}
      </ol>
      <button type="button" className="btn" onClick={add}>+ 칸 추가</button>

      <label className="field">
        <span>요리사 코멘트 <span className="small soft">(선택)</span></span>
        <textarea className={css.comment} rows={2} maxLength={100} value={draft.comment}
          onChange={(e) => update({ comment: e.target.value })} />
      </label>
      {!past && <PhotoPicker photos={photos} onChange={(next) => update({ photos: next })} />}

      <div className={css.actions}>
        <button type="button" className="btn primary" disabled={confirmed || items.length === 0}
          onClick={() => confirmMenu(date, meal, { items, comment: comment || undefined, photos })}>{confirmed ? '확정됨' : '확정'}</button>
        {!past && <button type="button" className="btn" disabled={!confirmed}
          onClick={async () => { if (menu) setShared(await shareMenu(menu)) }}>공유</button>}
      </div>
      <p className="small soft" role="status">
        {(shared && SHARE_MESSAGE[shared])
          || (past ? '최초 공개 메뉴는 그대로 보관하고 최종 메뉴만 바꿉니다.'
            : confirmed ? '식단이 완료되어 직원 화면에 공개되었습니다.'
            : published ? '바꾼 내용은 확정해야 직원 화면에 반영되고 공유할 수 있습니다.'
              : '확정하면 직원 화면에 공개되고 공유할 수 있습니다.')}
      </p>
      {shared === 'failed' && menu && <p className={css.copyText}>{menuText(menu)}</p>}
    </Dialog>
  )
}
