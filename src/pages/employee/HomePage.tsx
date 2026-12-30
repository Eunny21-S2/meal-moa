import { useState } from 'react'
import { Link } from 'react-router'
import { useDemo } from '../../app/DemoContext'
import { ChefAvatar } from '../../components/Avatar'
import { Dialog } from '../../components/Dialog'
import { FoodNoticeView } from '../../components/FoodNoticeView'
import { Segments } from '../../components/ui'
import { addDays, startOfMonth, startOfWeek } from '../../lib/date'
import { MEAL_LABEL, MEALS, requestPhase } from '../../lib/mealRules'
import { chefDaysOff } from '../../mocks/data'
import type { MealType, Menu } from '../../types'
import css from './HomePage.module.css'
import { RequestButtons } from './RequestButtons'

export function HomePage() {
  const { now, myRecords, publicMenu, isNew, foodNotice, noticeIsNew, markNoticeSeen } = useDemo()
  const [meal, setMeal] = useState<MealType>('lunch')
  const tomorrow = addDays(now.date, 1)
  const upcoming = [now.date, tomorrow]
    .filter((date) => !chefDaysOff.includes(date))
    .flatMap((date) => MEALS.map((meal) => publicMenu(date, meal)))
    .filter((m): m is Menu => m !== undefined)
  const shown = upcoming.filter((m) => m.meal === meal)
  /** 칠판 제목. 오늘과 내일 식단이 함께 보일 수 있어 둘을 구분한다. */
  const boardTitle = (m: Menu) => `${m.date === now.date ? '오늘의' : '내일의'} ${MEAL_LABEL[m.meal]}`
  /** 코멘트 출처는 짧게, 내일 식단만 구분한다. */
  const mealTitle = (m: Menu) => `${m.date === now.date ? '' : '내일 '}${MEAL_LABEL[m.meal]}`
  const comments = upcoming.filter((m) => m.comment)
  const countSince = (from: string) => myRecords.filter((r) => r.date >= from && r.date <= now.date).length

  return (
    <div className="stack">
      {foodNotice && noticeIsNew && (
        <Dialog title="시간 외 음식 공지" onClose={markNoticeSeen} mustConfirm>
          <FoodNoticeView notice={foodNotice} />
          <button type="button" className="btn primary" onClick={markNoticeSeen}>확인했어요</button>
        </Dialog>
      )}

      <section className="stack" aria-label="메뉴">
        <Segments label="식사 선택" value={meal} onChange={setMeal}
          options={MEALS.map((value) => ({
            value,
            label: <>{MEAL_LABEL[value]} 메뉴{upcoming.some((m) => m.meal === value && isNew(m)) && <> <span className="tag new">NEW</span></>}</>,
          }))} />
        {shown.length === 0 && (
          <p className="card board">
            {chefDaysOff.includes(now.date) ? '오늘은 요리사 휴무일이라 식단이 없습니다. 식당은 평소처럼 이용할 수 있어요.'
              : `아직 공개된 ${MEAL_LABEL[meal]} 메뉴가 없습니다. 식사 신청은 할 수 있어요.`}
          </p>
        )}
        <div className={css.menus}>
          {shown.map((m) => (
            <div key={m.date + m.meal} className={`card board ${css.menu}`}>
              <span className="row">
                <b className="chalk title">{boardTitle(m)}</b>
                {isNew(m) && <span className="tag new">NEW</span>}
                {m.editedAt && <span className="tag edit">수정</span>}
                {requestPhase(m.date, m.meal, now) === 'closed' && <span className="tag">신청 마감</span>}
              </span>
              <span className="chalk">{m.items.join(', ')}</span>
              <div className="row between">
                <Link to={`/meals?date=${m.date}&meal=${m.meal}`} className={css.detail}
                  aria-label={`${boardTitle(m)} 메뉴 자세히 보기`}>&gt; 자세히 보기</Link>
                <RequestButtons date={m.date} meal={m.meal} small />
              </div>
            </div>
          ))}
        </div>
      </section>

      {comments.length === 0 && (
        <section className="stack">
          <h2>요리사 코멘트</h2>
          <p className="card soft">등록된 코멘트가 없습니다.</p>
        </section>
      )}
      {/* 코멘트는 식단마다 하나씩이라, 어느 식단의 말인지 제목에 함께 적는다. */}
      {comments.map((m) => (
        <section key={m.date + m.meal} className="stack">
          <h2 className={css.commentTitle}>요리사 코멘트 <span className={`small soft ${css.from}`}>- {mealTitle(m)}</span></h2>
          <div className={`card ${css.comment}`}>
            <ChefAvatar color="#f4a261" size={40} />
            <p className="note quote">{m.comment}</p>
          </div>
        </section>
      ))}

      <section className="stack" aria-labelledby="record-title">
        <h2 id="record-title">나의 이용 기록</h2>
        <Link to="/my" className={`card ${css.record}`}>
          <span>이번 주<b className="mark">{countSince(startOfWeek(now.date))}회</b></span>
          <span>이번 달<b className="mark">{countSince(startOfMonth(now.date))}회</b></span>
          <span className="small soft">요리사가 확정한 실제 참석 기준</span>
        </Link>
      </section>
    </div>
  )
}
