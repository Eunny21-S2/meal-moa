import { useState } from 'react'
import { Link } from 'react-router'
import { useDemo } from '../../app/DemoContext'
import { FoodNoticeView } from '../../components/FoodNoticeView'
import { longDate } from '../../lib/date'
import { DEADLINE_LABEL, MEAL_LABEL, MEALS, mealKey, requestPhase } from '../../lib/mealRules'
import { employees } from '../../mocks/data'
import type { MealType } from '../../types'
import { AttendeesDialog } from './AttendeesDialog'
import css from './Chef.module.css'
import { MenuDialog } from './MenuDialog'
import { MenuStatus } from './MenuStatus'

export function ChefDashboard() {
  const { now, requests, overtime, foodNotice, findEmployee } = useDemo()
  const [popup, setPopup] = useState<{ type: 'people' | 'menu'; meal: MealType } | null>(null)

  return (
    <div className="stack">
      <h1>오늘 현황 <span className="soft">{longDate(now.date)}</span></h1>
      <div className={css.meals}>
        {MEALS.map((meal) => {
          const map = requests[mealKey(now.date, meal)] ?? {}
          const count = employees.filter((e) => map[e.id] === 'attend').length
          const open = requestPhase(now.date, meal, now) === 'open'
          return (
            <div key={meal} className={css.meal}>
              <section className="card">
                <div className="row between">
                  <h2>{MEAL_LABEL[meal]} 참석</h2>
                  <span className={`tag ${open ? 'ok' : 'no'}`}>{open ? `${DEADLINE_LABEL[meal]} 마감 예정` : '신청 마감'}</span>
                </div>
                <p className={css.count}><b className="mark">{count}</b>명</p>
                <button type="button" className={css.detail} aria-label={`${MEAL_LABEL[meal]} 명단 자세히 보기`}
                  onClick={() => setPopup({ type: 'people', meal })}>&gt; 자세히 보기</button>
              </section>
              <p className="row small soft">식단 상태 <MenuStatus date={now.date} meal={meal} /></p>
              <button type="button" className="btn primary" aria-label={`${MEAL_LABEL[meal]} 식단 입력`}
                onClick={() => setPopup({ type: 'menu', meal })}>식단 입력</button>
            </div>
          )
        })}
      </div>
      {popup?.type === 'people' && <AttendeesDialog date={now.date} meal={popup.meal} onClose={() => setPopup(null)} />}
      {popup?.type === 'menu' && <MenuDialog date={now.date} meal={popup.meal} onClose={() => setPopup(null)} />}

      <section className="card stack">
        <div className="row between"><h2>오늘 시간 외 식사 예정</h2><Link to="/chef/overtime">시간 외·음식 공지</Link></div>
        <ul className={css.overtime}>
          {overtime.toSorted((a, b) => a.time.localeCompare(b.time)).map((o) => (
            <li key={o.employeeId}><b>{o.time}</b> {findEmployee(o.employeeId)?.name}</li>
          ))}
        </ul>
        <div className={`stack ${css.food}`}>
          <h3>공지된 음식</h3>
          {foodNotice ? <FoodNoticeView notice={foodNotice} /> : <p className="soft">오늘 공지한 음식이 없습니다.</p>}
        </div>
      </section>
    </div>
  )
}
