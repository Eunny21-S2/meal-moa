import { useEffect, useRef, useState } from 'react'
import { Icon } from '../components/ui'
import { MEAL_LABEL } from '../lib/mealRules'
import { useDemo } from './DemoContext'
import css from './AttendanceBell.module.css'

/** 마지막으로 확인한 뒤 오늘 참석 인원이 바뀌었는지 알려준다. 목록을 닫으면 확인한 것으로 처리한다. */
export function AttendanceBell() {
  const { attendanceChanges: changes, markAttendanceSeen } = useDemo()
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const close = () => { setOpen(false); markAttendanceSeen() }

  useEffect(() => {
    if (!open) return
    const onPointer = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) close() }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  })

  return (
    <div className={css.root} ref={root}>
      <button type="button" className={css.bell} aria-expanded={open} onClick={() => (open ? close() : setOpen(true))}
        aria-label={changes.length ? `참석 인원 변경 알림 ${changes.length}건` : '참석 인원 변경 알림 없음'}>
        <Icon name="bell" />
        {changes.length > 0 && <span className={css.badge}>{changes.length}</span>}
      </button>
      {open && (
        <section className={css.panel} aria-label="참석 인원 변경">
          <b>오늘 참석 인원 변경</b>
          {changes.length === 0 && <p className="small soft">새로운 변경이 없습니다.</p>}
          {changes.map((c) => (
            <div key={c.meal} className={css.item}>
              <p>{MEAL_LABEL[c.meal]} {c.before}명 → <b>{c.after}명</b></p>
              {c.joined.length > 0 && <p className="small soft">참석 추가: {c.joined.join(', ')}</p>}
              {c.left.length > 0 && <p className="small soft">참석 취소: {c.left.join(', ')}</p>}
            </div>
          ))}
        </section>
      )}
    </div>
  )
}
