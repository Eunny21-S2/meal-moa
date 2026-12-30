import { useState } from 'react'
import { Link } from 'react-router'
import { useDemo } from '../../app/DemoContext'
import { Icon } from '../../components/ui'
import { longDate } from '../../lib/date'
import { DEADLINE_LABEL, MEAL_LABEL, MEALS, mealKey, requestPhase } from '../../lib/mealRules'
import { chefDaysOff, employees } from '../../mocks/data'
import type { MealType } from '../../types'
import { AttendeesDialog } from './AttendeesDialog'
import css from './Chef.module.css'
import { MenuDialog } from './MenuDialog'
import { PhotosDialog } from './PhotosDialog'

export function ChefDashboard() {
  const { now, menus, requests, overtime, foodNotice, findEmployee } = useDemo()
  const [popup, setPopup] = useState<{ type: 'people' | 'menu' | 'photos'; meal: MealType } | null>(null)

  const visitors = overtime.filter((o) => o.date === now.date).toSorted((a, b) => a.time.localeCompare(b.time))
  const foods = foodNotice
    ? [{ label: '먹어도 돼요', items: foodNotice.ok }, { label: '먹으면 안 돼요', items: foodNotice.no }].filter((g) => g.items.length > 0)
    : []

  return (
    <div className="stack">
      <div className="row between">
        <h1>오늘 현황</h1>
        <p className="soft edge">{longDate(now.date)}</p>
      </div>

      {chefDaysOff.includes(now.date) ? <p className="notice"><b>오늘은 요리사 휴무일입니다.</b> 식단과 식사 신청이 없습니다.</p> : (
        <div className={`card ${css.counts}`}>
          {MEALS.map((meal) => {
            const map = requests[mealKey(now.date, meal)] ?? {}
            const count = employees.filter((e) => map[e.id] === 'attend').length
            const open = requestPhase(now.date, meal, now) === 'open'
            const published = menus.some((m) => m.date === now.date && m.meal === meal && m.status === 'published')
            return (
              <section key={meal} aria-label={MEAL_LABEL[meal]}>
                <button type="button" className={css.attendees} aria-label={`${MEAL_LABEL[meal]} 참석 ${count}명, 명단 자세히 보기`}
                  onClick={() => setPopup({ type: 'people', meal })}>
                  <span>{MEAL_LABEL[meal]}</span>
                  <span className={css.count}><b className="mark">{count}</b>명</span>
                  <span className="small soft">{open ? `${DEADLINE_LABEL[meal]} 마감` : '신청 마감'}</span>
                  <span className={`small ${css.open}`}>&gt; 자세히 보기</span>
                </button>
                {/* 아직 공개하지 않아 할 일이 남은 식단만 진한 색으로 강조한다. */}
                <div className={css.countActions}>
                  <button type="button" className={`btn ${published ? css.quiet : 'primary'}`}
                    onClick={() => setPopup({ type: 'menu', meal })}>
                    <span className="sr-only">{MEAL_LABEL[meal]}</span>{published ? '식단 수정' : '식단 입력'}
                  </button>
                  <button type="button" className={`btn ${css.camera}`} aria-label={`${MEAL_LABEL[meal]} 사진`} title="사진"
                    onClick={() => setPopup({ type: 'photos', meal })}><Icon name="camera" /></button>
                </div>
              </section>
            )
          })}
        </div>
      )}

      <section className={`stack ${css.visit}`} aria-labelledby="visitor-title">
        <div className={`row between ${css.head}`}>
          <h2 id="visitor-title" className="edge">시간 외 식사</h2>
          <span className="edge"><Link to="/chef/overtime" className={`small ${css.manage}`} aria-label="시간 외·음식 공지 관리">&gt; 관리</Link></span>
        </div>
        <div className="card stack">
          {visitors.length === 0 ? <p className="soft">방문 예정자가 없습니다.</p> : (
            <ul className={css.overtime}>
              {visitors.map((o) => <li key={o.employeeId}><b>{o.time}</b> {findEmployee(o.employeeId)?.name}</li>)}
            </ul>
          )}
          <div className={css.food}>
            <p className="row between small soft"><span>공지된 음식{!foodNotice && ' 없음'}</span>{foodNotice && <span>{foodNotice.at} 등록</span>}</p>
            {foods.map((g) => <p key={g.label} className="small"><b>{g.label}</b> {g.items.join(', ')}</p>)}
          </div>
        </div>
      </section>

      {popup?.type === 'people' && <AttendeesDialog date={now.date} meal={popup.meal} onClose={() => setPopup(null)} />}
      {popup?.type === 'photos' && <PhotosDialog date={now.date} meal={popup.meal} onClose={() => setPopup(null)} />}
      {popup?.type === 'menu' && <MenuDialog date={now.date} meal={popup.meal} onClose={() => setPopup(null)} />}
    </div>
  )
}
