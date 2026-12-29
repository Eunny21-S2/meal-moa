import { useState } from 'react'
import { Link } from 'react-router'
import { useDemo } from '../../app/DemoContext'
import { longDate, shortDate, startOfWeek, weekDates, weekdayName } from '../../lib/date'
import { DEADLINE_LABEL, MEAL_LABEL, MEALS, mealKey, requestPhase } from '../../lib/mealRules'
import { employees, holidays } from '../../mocks/data'
import type { MealType } from '../../types'
import { AttendeesDialog } from './AttendeesDialog'
import css from './Chef.module.css'
import { MenuDialog } from './MenuDialog'

export function ChefDashboard() {
  const { now, menus, requests, overtime, findEmployee } = useDemo()
  const [popup, setPopup] = useState<{ type: 'people' | 'menu'; meal: MealType } | null>(null)
  const statusOf = (date: string, meal: MealType) => {
    const menu = menus.find((m) => m.date === date && m.meal === meal)
    if (!menu) return <span className="tag">미작성</span>
    return menu.status === 'draft' ? <span className="tag edit">작성 중</span> : <span className="tag ok">공개</span>
  }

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
                <p className={css.count}><b>{count}</b>명</p>
                <button type="button" className={css.detail} aria-label={`${MEAL_LABEL[meal]} 명단 자세히 보기`}
                  onClick={() => setPopup({ type: 'people', meal })}>&gt; 자세히 보기</button>
              </section>
              <button type="button" className="btn primary" aria-label={`${MEAL_LABEL[meal]} 식단 입력`}
                onClick={() => setPopup({ type: 'menu', meal })}>식단 입력</button>
            </div>
          )
        })}
      </div>
      {popup?.type === 'people' && <AttendeesDialog date={now.date} meal={popup.meal} onClose={() => setPopup(null)} />}
      {popup?.type === 'menu' && <MenuDialog date={now.date} meal={popup.meal} onClose={() => setPopup(null)} />}

      <section className="card stack">
        <div className="row between"><h2>이번 주 식단</h2><Link to="/chef/menus">식단 관리</Link></div>
        <ul className={css.week}>
          {weekDates(startOfWeek(now.date)).map((d) => (
            <li key={d} className={d === now.date ? css.today : ''}>
              <b>{shortDate(d)} {weekdayName(d)}</b>
              {holidays.includes(d) ? <span className="tag no">휴무</span>
                : MEALS.map((m) => <span key={m} className={css.status}>{MEAL_LABEL[m]} {statusOf(d, m)}</span>)}
            </li>
          ))}
        </ul>
      </section>

      <section className="card stack">
        <div className="row between"><h2>오늘 시간 외 식사 예정</h2><Link to="/chef/overtime">시간 외·음식 공지</Link></div>
        <ul className={css.overtime}>
          {overtime.toSorted((a, b) => a.time.localeCompare(b.time)).map((o) => (
            <li key={o.employeeId}><b>{o.time}</b> {findEmployee(o.employeeId)?.name}</li>
          ))}
        </ul>
      </section>
    </div>
  )
}
