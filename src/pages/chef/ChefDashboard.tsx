import { Link } from 'react-router'
import { useDemo } from '../../app/DemoContext'
import { longDate, shortDate, startOfWeek, weekDates, weekdayName } from '../../lib/date'
import { DEADLINE_LABEL, MEAL_LABEL, MEALS, mealKey, requestPhase } from '../../lib/mealRules'
import { employees, holidays, menus } from '../../mocks/data'
import type { MealType } from '../../types'
import css from './Chef.module.css'

export function ChefDashboard() {
  const { now, requests, overtime, findEmployee } = useDemo()
  const statusOf = (date: string, meal: MealType) => {
    const menu = menus.find((m) => m.date === date && m.meal === meal)
    if (!menu) return <span className="tag">미작성</span>
    return menu.status === 'draft' ? <span className="tag edit">작성 중</span> : <span className="tag ok">공개</span>
  }

  return (
    <div className="stack">
      <h1>오늘 현황 <span className="soft">{longDate(now.date)}</span></h1>
      <div className={css.cards}>
        {MEALS.map((meal) => {
          const map = requests[mealKey(now.date, meal)] ?? {}
          const names = (value?: string) => employees.filter((e) => map[e.id] === value).map((e) => e.name)
          const open = requestPhase(now.date, meal, now) === 'open'
          return (
            <section key={meal} className="card stack">
              <div className="row between">
                <h2>{MEAL_LABEL[meal]} 신청</h2>
                <span className={`tag ${open ? 'ok' : 'no'}`}>{open ? `${DEADLINE_LABEL[meal]} 마감 예정` : '신청 마감'}</span>
              </div>
              <div className={css.groups}>
                {([['참석', 'attend'], ['불참', 'absent'], ['미신청', undefined]] as const).map(([label, value]) => {
                  const list = names(value)
                  return (
                    <details key={label} name={meal}>
                      <summary>{label}<b>{list.length}명</b></summary>
                      <p>{list.join(', ') || '없음'}</p>
                    </details>
                  )
                })}
              </div>
              <p className="small soft">인원수를 누르면 이름을 볼 수 있습니다.</p>
            </section>
          )
        })}
      </div>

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
