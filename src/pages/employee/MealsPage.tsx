import { useEffect } from 'react'
import { useSearchParams } from 'react-router'
import { useDemo } from '../../app/DemoContext'
import { PhotoCarousel } from '../../components/PhotoCarousel'
import { RequestTag, Segments } from '../../components/ui'
import { addDays, dayOfMonth, longDate, shortDate, startOfWeek, weekDates, weekdayName } from '../../lib/date'
import { DEADLINE_LABEL, MEAL_LABEL, MEALS, mealKey, requestPhase } from '../../lib/mealRules'
import { absences, holidays } from '../../mocks/data'
import type { MealType } from '../../types'
import css from './MealsPage.module.css'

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

  const holiday = holidays.includes(date)
  const phase = requestPhase(date, meal, now)
  const mine = demo.myRequest(date, meal)
  const monday = startOfWeek(date)
  const absence = absences.filter((a) => a.date === date)

  return (
    <div className="stack">
      <h1>식단·식사 신청</h1>

      <div className={`card ${css.week}`}>
        <div className="row between">
          <button className="btn" type="button" onClick={() => go(addDays(date, -7))} aria-label="이전 주">‹</button>
          <b>{shortDate(monday)} ~ {shortDate(addDays(monday, 6))}</b>
          <button className="btn" type="button" onClick={() => go(addDays(date, 7))} aria-label="다음 주">›</button>
        </div>
        <div className={css.days}>
          {weekDates(monday).map((d) => (
            <button key={d} type="button" aria-pressed={d === date} onClick={() => go(d)}
              aria-label={`${longDate(d)}${d === now.date ? ' 오늘' : ''}${holidays.includes(d) ? ' 휴무' : ''}`}>
              <span>{weekdayName(d)}</span><b>{dayOfMonth(d)}</b>
              <small>{holidays.includes(d) ? '휴무' : d === now.date ? '오늘' : '\u00a0'}</small>
            </button>
          ))}
        </div>
      </div>

      <div className="row between">
        <h2>{longDate(date)}</h2>
        {date !== now.date && <button className="btn" type="button" onClick={() => go(now.date)}>오늘로</button>}
      </div>

      {holiday && <p className="notice"><b>구내식당 휴무일입니다.</b> 점심·저녁 식사를 신청할 수 없습니다.</p>}
      {absence.map((a) => <p key={a.time} className="notice"><b>요리사 부재 {a.time}</b> {a.note}</p>)}

      <Segments label="식사 선택" value={meal} onChange={(m) => go(date, m)}
        options={MEALS.map((m) => ({ value: m, label: MEAL_LABEL[m] }))} />

      <div className={css.columns}>
        <section className="card stack" aria-labelledby="menu-heading">
          <div className="row">
            <h2 id="menu-heading">{MEAL_LABEL[meal]} 메뉴</h2>
            {menu && demo.isNew(menu) && <span className="tag new">NEW</span>}
            {menu?.editedAt && <span className="tag edit">메뉴 수정 {shortDate(menu.editedAt.slice(0, 10))} {menu.editedAt.slice(11)}</span>}
          </div>
          {menu ? (
            <>
              <PhotoCarousel key={seenKey} count={date === now.date ? menu.photoCount : 0} label={MEAL_LABEL[meal]} />
              <ul className={css.items}>{menu.items.map((item) => <li key={item}>{item}</li>)}</ul>
              {menu.comment && <div className={css.comment}><b className="small">요리사 코멘트</b><p>{menu.comment}</p></div>}
            </>
          ) : (
            <p className="soft">
              {holiday ? '휴무일에는 식단이 없습니다.'
                : phase === 'open' ? '아직 메뉴가 등록되지 않았습니다. 식사 신청은 먼저 할 수 있어요.'
                  : '등록된 메뉴가 없습니다.'}
            </p>
          )}
        </section>

        {!holiday && (
          <section className="card stack" aria-labelledby="request-heading">
            <div className="row between"><h2 id="request-heading">{MEAL_LABEL[meal]} 신청</h2><RequestTag value={mine} /></div>
            <div className={css.choice}>
              {(['attend', 'absent'] as const).map((v) => (
                <button key={v} type="button" aria-pressed={mine === v} disabled={phase !== 'open'}
                  className={css[v]} onClick={() => demo.setMyRequest(date, meal, v)}>
                  {v === 'attend' ? '참석' : '불참'}
                </button>
              ))}
            </div>
            <p className="small soft" role="status">
              {phase === 'open' && `${longDate(date)} ${DEADLINE_LABEL[meal]}에 마감합니다. 그 전까지 바꿀 수 있어요.`}
              {phase === 'closed' && '신청이 마감되어 변경할 수 없습니다.'}
              {phase === 'notYet' && `${longDate(addDays(date, -1))}부터 신청할 수 있습니다.`}
            </p>
          </section>
        )}
      </div>
    </div>
  )
}
