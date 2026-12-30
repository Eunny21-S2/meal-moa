import { useEffect } from 'react'
import { useSearchParams } from 'react-router'
import { useDemo } from '../../app/DemoContext'
import { PhotoCarousel } from '../../components/PhotoCarousel'
import { Segments } from '../../components/ui'
import { WeekPicker } from '../../components/WeekPicker'
import { longDate, shortDate } from '../../lib/date'
import { MEAL_LABEL, MEALS, mealKey, requestPhase } from '../../lib/mealRules'
import { absences, chefDaysOff } from '../../mocks/data'
import type { MealType } from '../../types'
import css from './MealsPage.module.css'
import { RequestButtons } from './RequestButtons'

export function MealsPage() {
  const demo = useDemo()
  const { now, markSeen } = demo
  const [params, setParams] = useSearchParams()
  const raw = params.get('date') ?? ''
  const date = /^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(raw) ? raw : now.date
  const meal: MealType = params.get('meal') === 'dinner' ? 'dinner' : 'lunch'
  const go = (nextDate: string, nextMeal = meal) => setParams({ date: nextDate, meal: nextMeal }, { replace: true })

  const menu = demo.publicMenu(date, meal)
  const seenKey = menu ? mealKey(date, meal) : ''
  // 화면을 떠날 때 '본 메뉴'로 처리해, 보고 있는 동안에는 NEW가 유지되게 한다.
  // 개발 모드(StrictMode)는 효과를 즉시 한 번 해제하므로, 실제로 화면에 머문 뒤에만 처리한다.
  useEffect(() => {
    if (!seenKey) return
    let shown = false
    const timer = setTimeout(() => { shown = true })
    return () => {
      clearTimeout(timer)
      if (shown) markSeen(seenKey)
    }
  }, [seenKey])

  const chefOff = chefDaysOff.includes(date)
  const phase = requestPhase(date, meal, now)
  const absence = absences.filter((a) => a.date === date)

  return (
    <div className="stack">
      <h1>식단·식사 신청</h1>

      <WeekPicker date={date} today={now.date} daysOff={chefDaysOff} onChange={(d) => go(d)} />

      <div className="row between date-row">
        <h2>{longDate(date)}</h2>
        {date !== now.date && <button className="btn" type="button" onClick={() => go(now.date)}>오늘로</button>}
      </div>

      {chefOff && <p className="notice"><b>요리사 휴무일입니다.</b> 식단과 식사 신청은 없지만, 식당은 평소처럼 이용할 수 있습니다.</p>}
      {absence.map((a) => <p key={a.time} className="notice"><b>요리사 부재 {a.time}</b> {a.note}</p>)}

      <Segments label="식사 선택" value={meal} onChange={(m) => go(date, m)}
        options={MEALS.map((m) => ({ value: m, label: MEAL_LABEL[m] }))} />

      <div className={css.columns}>
        <section className="card board stack" aria-labelledby="menu-heading">
          <div className="row">
            <h2 id="menu-heading" className="chalk title">{MEAL_LABEL[meal]} 메뉴</h2>
            {menu && demo.isNew(menu) && <span className="tag new">NEW</span>}
            {menu?.editedAt && <span className="tag edit">수정 {shortDate(menu.editedAt.slice(0, 10))} {menu.editedAt.slice(11)}</span>}
          </div>
          {menu ? (
            <>
              <PhotoCarousel key={seenKey} photos={date >= now.date ? menu.photos : []} label={MEAL_LABEL[meal]} />
              <ul className={`chalk ${css.items}`}>{menu.items.map((item) => <li key={item}>{item}</li>)}</ul>
              {menu.comment && <div className={css.comment}><b className="small">요리사 코멘트</b><p className="note quote">{menu.comment}</p></div>}
            </>
          ) : (
            <p className="soft">
              {chefOff ? '요리사가 쉬는 날이라 식단이 없습니다.'
                : phase === 'open' ? '아직 메뉴가 등록되지 않았습니다. 식사 신청은 먼저 할 수 있어요.'
                  : '등록된 메뉴가 없습니다.'}
            </p>
          )}
        </section>

        {!chefOff && (
          <section className="card stack" aria-label="식사 신청">
            <RequestButtons date={date} meal={meal} />
          </section>
        )}
      </div>
    </div>
  )
}
