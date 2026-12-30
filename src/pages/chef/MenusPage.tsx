import { useState } from 'react'
import { useDemo } from '../../app/DemoContext'
import { Icon } from '../../components/ui'
import { WeekPicker } from '../../components/WeekPicker'
import { addDays, longDate, shortDate, startOfWeek, weekDates, weekdayName } from '../../lib/date'
import { MEAL_LABEL, MEALS } from '../../lib/mealRules'
import { chefDaysOff } from '../../mocks/data'
import type { MealType } from '../../types'
import css from './Chef.module.css'
import { MenuDialog } from './MenuDialog'
import { MenuStatus } from './MenuStatus'
import { PhotosDialog } from './PhotosDialog'

/** 오늘 식단은 대시보드에서 바로 입력하므로, 여기서는 내일을 먼저 보여준다. */
export function MenusPage() {
  const { now, menus } = useDemo()
  const tomorrow = addDays(now.date, 1)
  const [date, setDate] = useState(tomorrow)
  const [editing, setEditing] = useState<MealType | null>(null)
  const [photosOf, setPhotosOf] = useState<MealType | null>(null)
  const past = date < now.date
  const dayName = date === now.date ? '오늘' : date === tomorrow ? '내일' : past ? '지난 식단' : ''

  return (
    <div className="stack">
      <h1>식단 관리</h1>
      <WeekPicker date={date} today={now.date} daysOff={chefDaysOff} onChange={setDate} />

      <div className="row between date-row">
        <h2>{longDate(date)} {dayName && <span className="soft">{dayName}</span>}</h2>
        {date !== tomorrow && <button type="button" className="btn" onClick={() => setDate(tomorrow)}>내일로</button>}
      </div>

      {chefDaysOff.includes(date) ? <p className="notice"><b>요리사 휴무일입니다.</b> 식단을 입력하지 않습니다.</p> : (
        <div className={css.meals}>
          {MEALS.map((meal) => {
            const menu = menus.find((m) => m.date === date && m.meal === meal)
            const action = past ? '최종 메뉴 수정' : menu?.status === 'published' ? '식단 수정' : '식단 입력'
            return (
              <div key={meal} className={css.meal}>
                <section className="card stack">
                  <div className="row between"><h2>{MEAL_LABEL[meal]}</h2><MenuStatus date={date} meal={meal} /></div>
                  {menu?.items.length ? <ul className={css.items}>{menu.items.map((item) => <li key={item}>{item}</li>)}</ul>
                    : <p className="soft">{past ? '등록된 식단이 없습니다.' : '아직 입력하지 않았습니다.'}</p>}
                  {menu?.comment && <p className="small"><b>코멘트</b> {menu.comment}</p>}
                  {!past && menu && menu.photos.length > 0 && <p className="small soft">사진 {menu.photos.length}장</p>}
                  {menu?.firstItems && <p className="small soft">최초 공개 메뉴: {menu.firstItems.join(', ')}</p>}
                </section>
                {(!past || menu) && (
                  <div className={css.mealActions}>
                    <button type="button" className={past ? 'btn' : 'btn primary'} onClick={() => setEditing(meal)}
                      aria-label={`${MEAL_LABEL[meal]} ${action}`}>
                      {action}
                    </button>
                    {!past && (
                      <button type="button" className={`btn ${css.camera}`} aria-label={`${MEAL_LABEL[meal]} 사진`} title="사진"
                        onClick={() => setPhotosOf(meal)}><Icon name="camera" /></button>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      <section className="card stack">
        <h2>주간 식단</h2>
        <ul className={css.week}>
          {weekDates(startOfWeek(date)).map((d) => (
            <li key={d} className={d === now.date ? css.today : ''}>
              <b>{shortDate(d)} {weekdayName(d)}</b>
              {chefDaysOff.includes(d) ? <span className="tag no">요리사 휴무</span>
                : MEALS.map((m) => <span key={m} className={css.status}>{MEAL_LABEL[m]} <MenuStatus date={d} meal={m} /></span>)}
            </li>
          ))}
        </ul>
      </section>

      {photosOf && <PhotosDialog date={date} meal={photosOf} onClose={() => setPhotosOf(null)} />}
      {editing && <MenuDialog date={date} meal={editing} onClose={() => setEditing(null)} />}
    </div>
  )
}
