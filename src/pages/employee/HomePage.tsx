import { useState } from 'react'
import { Link } from 'react-router'
import { useDemo } from '../../app/DemoContext'
import { ChefAvatar } from '../../components/Avatar'
import { Dialog } from '../../components/Dialog'
import { FoodNoticeView } from '../../components/FoodNoticeView'
import { RequestTag, Segments } from '../../components/ui'
import { addDays, longDate, startOfMonth, startOfWeek } from '../../lib/date'
import { MEAL_LABEL, MEALS } from '../../lib/mealRules'
import { holidays } from '../../mocks/data'
import type { MealType, Menu } from '../../types'
import css from './HomePage.module.css'

export function HomePage() {
  const { now, myRecords, publicMenu, isNew, myRequest, foodNotice, noticeIsNew, markNoticeSeen } = useDemo()
  const [meal, setMeal] = useState<MealType>('lunch')
  const tomorrow = addDays(now.date, 1)
  const upcoming = [now.date, tomorrow]
    .filter((date) => !holidays.includes(date))
    .flatMap((date) => MEALS.map((meal) => publicMenu(date, meal)))
    .filter((m): m is Menu => m !== undefined)
  const shown = upcoming.filter((m) => m.meal === meal)
  /** 화면이 오늘 기준이므로 오늘 식단에는 날짜를 붙이지 않고, 내일 식단만 구분한다. */
  const mealTitle = (m: Menu) => `${m.date === now.date ? '' : '내일 '}${MEAL_LABEL[m.meal]}`
  const comments = upcoming.filter((m) => m.comment)
  const countSince = (from: string) => myRecords.filter((r) => r.date >= from && r.date <= now.date).length

  return (
    <div className="stack">
      <h1>{longDate(now.date)}</h1>
      {foodNotice && noticeIsNew && (
        <Dialog title="시간 외 음식 공지" onClose={markNoticeSeen}>
          <FoodNoticeView notice={foodNotice} />
          <button type="button" className="btn primary" onClick={markNoticeSeen}>확인했어요</button>
        </Dialog>
      )}

      <section className="stack" aria-labelledby="menu-title">
        <h2 id="menu-title">메뉴 알림</h2>
        <Segments label="식사 선택" value={meal} onChange={setMeal}
          options={MEALS.map((value) => ({
            value,
            label: <>{MEAL_LABEL[value]}{upcoming.some((m) => m.meal === value && isNew(m)) && <> <span className="tag new">NEW</span></>}</>,
          }))} />
        {shown.length === 0 && <p className="card">아직 공개된 {MEAL_LABEL[meal]} 메뉴가 없습니다. 식사 신청은 할 수 있어요.</p>}
        <div className={css.menus}>
          {shown.map((m) => (
            <Link key={m.date + m.meal} to={`/meals?date=${m.date}&meal=${m.meal}`} className={`card ${css.menu}`}>
              <span className="row">
                <b>{mealTitle(m)}</b>
                {isNew(m) && <span className="tag new">NEW</span>}
                {m.editedAt && <span className="tag edit">메뉴 수정</span>}
              </span>
              <span className={css.items}>{m.items.join(', ')}</span>
              <span className="row small soft">내 신청 <RequestTag value={myRequest(m.date, m.meal)} /></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="stack" aria-labelledby="comment-title">
        <h2 id="comment-title">요리사 코멘트</h2>
        {comments.length === 0 && <p className="card soft">등록된 코멘트가 없습니다.</p>}
        {comments.map((m) => (
          <div key={m.date + m.meal} className={`card ${css.comment}`}>
            <ChefAvatar color="#b8371d" size={40} />
            <div><p>{m.comment}</p><p className="small soft">{mealTitle(m)}</p></div>
          </div>
        ))}
      </section>

      <section className="stack" aria-labelledby="record-title">
        <h2 id="record-title">나의 이용 기록</h2>
        <Link to="/my" className={`card ${css.record}`}>
          <span>이번 주<b>{countSince(startOfWeek(now.date))}회</b></span>
          <span>이번 달<b>{countSince(startOfMonth(now.date))}회</b></span>
          <span className="small soft">요리사가 확정한 실제 참석 기준</span>
        </Link>
      </section>
    </div>
  )
}
