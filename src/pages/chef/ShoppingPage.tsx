import { useRef, useState, type FormEvent } from 'react'
import { useDemo } from '../../app/DemoContext'
import { WeekPicker } from '../../components/WeekPicker'
import { longDate, shortDate } from '../../lib/date'
import { chefDaysOff } from '../../mocks/data'
import type { ShoppingItem } from '../../types'
import css from './ShoppingPage.module.css'

function Fields({ name, amount, label }: { name?: string; amount?: string; label: string }) {
  return (
    <>
      <input name="name" defaultValue={name} maxLength={30} required placeholder="식재료" aria-label={`${label} 식재료`} autoFocus={name !== undefined} />
      <input name="amount" defaultValue={amount} maxLength={20} placeholder="수량" aria-label={`${label} 수량`} />
    </>
  )
}

function readForm(form: HTMLFormElement) {
  const data = new FormData(form)
  return { name: String(data.get('name')).trim(), amount: String(data.get('amount')).trim() }
}

export function ShoppingPage() {
  const { now, shopping, addShopping, updateShopping, removeShopping, restoreShopping } = useDemo()
  const [date, setDate] = useState(now.date)
  const [editing, setEditing] = useState<number | null>(null)
  const [removed, setRemoved] = useState<ShoppingItem | null>(null)
  const addForm = useRef<HTMLFormElement>(null)

  const list = shopping.filter((s) => s.date === date).sort((a, b) => Number(a.done) - Number(b.done) || a.id - b.id)
  const left = list.filter((s) => !s.done).length
  const overdue = shopping.filter((s) => s.date < now.date && !s.done)
  const go = (next: string) => { setDate(next); setEditing(null); setRemoved(null) }

  const add = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const value = readForm(e.currentTarget)
    if (!value.name) return
    addShopping(date, value)
    e.currentTarget.reset()
    addForm.current?.querySelector('input')?.focus()
  }
  const save = (e: FormEvent<HTMLFormElement>, id: number) => {
    e.preventDefault()
    const value = readForm(e.currentTarget)
    if (!value.name) return
    updateShopping(id, value)
    setEditing(null)
  }

  return (
    <div className="stack">
      <h1>장보기 목록</h1>
      <WeekPicker date={date} today={now.date} daysOff={chefDaysOff} onChange={go} />
      <div className="row between date-row">
        <h2>{longDate(date)} {date === now.date && <span className="soft">오늘</span>}</h2>
        {date !== now.date && <button type="button" className="btn" onClick={() => go(now.date)}>오늘로</button>}
      </div>

      {date === now.date && overdue.length > 0 && (
        <div className="notice row between">
          <p><b>지난 날 못 산 재료 {overdue.length}개</b><br />{overdue.map((s) => `${s.name} (${shortDate(s.date)})`).join(', ')}</p>
          <button type="button" className="btn" onClick={() => overdue.forEach((s) => updateShopping(s.id, { date: now.date }))}>오늘로 옮기기</button>
        </div>
      )}

      <section className="card stack">
        <form ref={addForm} className={css.form} onSubmit={add}>
          <Fields label="추가할" />
          <button className="btn primary">추가</button>
        </form>
        <p className="small soft" role="status">
          {list.length === 0 ? '아직 적은 재료가 없습니다.' : left === 0 ? `${list.length}개를 모두 샀습니다.` : `전체 ${list.length}개 중 ${left}개 남았습니다.`}
        </p>
        {list.length > 0 && (
          <ul className={css.list}>
            {list.map((s) => (
              <li key={s.id}>
                {editing === s.id ? (
                  <form className={css.form} onSubmit={(e) => save(e, s.id)}>
                    <Fields name={s.name} amount={s.amount} label="수정할" />
                    <span className={css.buttons}>
                      <button className="btn primary">저장</button>
                      <button type="button" className="btn" onClick={() => setEditing(null)}>취소</button>
                    </span>
                  </form>
                ) : (
                  <>
                    <label className={s.done ? css.done : ''}>
                      <input type="checkbox" checked={s.done} onChange={() => updateShopping(s.id, { done: !s.done })} />
                      <span><b>{s.name}</b> {s.amount && <span className="soft">{s.amount}</span>}</span>
                    </label>
                    <button type="button" className="btn" aria-label={`${s.name} 수정`} onClick={() => setEditing(s.id)}>수정</button>
                    <button type="button" className="btn" aria-label={`${s.name} 삭제`}
                      onClick={() => { removeShopping(s.id); setRemoved(s) }}>삭제</button>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
        {removed && (
          <div className={`row between ${css.undo}`}>
            <span role="status">‘{removed.name}’ 삭제함</span>
            <button type="button" className="btn" onClick={() => { restoreShopping(removed); setRemoved(null) }}>되돌리기</button>
          </div>
        )}
      </section>
    </div>
  )
}
