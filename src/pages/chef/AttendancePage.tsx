import { useState } from 'react'
import { useDemo } from '../../app/DemoContext'
import { Segments } from '../../components/ui'
import { WeekPicker } from '../../components/WeekPicker'
import { addDays, longDate } from '../../lib/date'
import { canRecordResult, MEAL_LABEL, MEALS, mealKey, requestPhase, RESULT_FROM_LABEL } from '../../lib/mealRules'
import { chefDaysOff, employees } from '../../mocks/data'
import type { MealType } from '../../types'
import css from './AttendancePage.module.css'

/** 신청 구분별로, 신청과 실제 결과가 다를 때 붙일 표시 */
const GROUPS = [
  { value: 'attend', label: '참석 신청', differs: '안 옴' },
  { value: 'absent', label: '불참 신청', differs: '예외 참석' },
  { value: undefined, label: '미신청', differs: '미신청 참석' },
] as const

export function AttendancePage() {
  const { now, requests, results, resultDrafts, setResultDraft, confirmResult } = useDemo()
  const [date, setDate] = useState(now.date)
  const [meal, setMeal] = useState<MealType>('lunch')
  const key = mealKey(date, meal)
  const map = requests[key]
  const recording = canRecordResult(date, meal, now)
  const tomorrow = addDays(now.date, 1)

  const applied = employees.filter((e) => map?.[e.id] === 'attend').map((e) => e.id)
  const saved = results[key]
  // 처음에는 참석 신청한 사람이 모두 왔다고 보고, 달라진 사람만 고치게 한다.
  const came = resultDrafts[key] ?? saved ?? applied
  const confirmed = saved !== undefined && saved.length === came.length && came.every((id) => saved.includes(id))
  const toggle = (id: string) =>
    setResultDraft(date, meal, came.includes(id) ? came.filter((c) => c !== id) : [...came, id])

  return (
    <div className="stack">
      <h1>식수·참석 관리</h1>
      <WeekPicker date={date} today={now.date} daysOff={chefDaysOff} onChange={setDate} />
      <div className="row between date-row">
        <h2>{longDate(date)} {date === now.date ? <span className="soft">오늘</span> : date === tomorrow && <span className="soft">내일</span>}</h2>
        <button type="button" className="btn" onClick={() => setDate(date === now.date ? tomorrow : now.date)}>
          {date === now.date ? '내일로' : '오늘로'}
        </button>
      </div>
      <Segments label="식사 선택" value={meal} onChange={setMeal}
        options={MEALS.map((value) => ({ value, label: MEAL_LABEL[value] }))} />

      {chefDaysOff.includes(date) ? <p className="notice"><b>요리사 휴무일입니다.</b> 식사 신청을 받지 않습니다.</p>
        : requestPhase(date, meal, now) === 'notYet' ? <p className="notice">{longDate(addDays(date, -1))}부터 신청을 받습니다.</p>
          : !map ? <p className="notice">보관된 신청 기록이 없습니다.</p> : (
            <>
              <p className={`small soft edge ${css.hint}`}>
                {recording ? '실제로 온 사람에 체크하세요. 참석 신청한 사람은 미리 체크되어 있습니다.'
                  : `실제 참석 결과는 ${date === now.date ? '오늘' : '당일'} ${RESULT_FROM_LABEL[meal]}부터 기록할 수 있습니다.`}
              </p>
              <div className={css.groups}>
                {GROUPS.map((group) => {
                  const list = employees.filter((e) => map[e.id] === group.value)
                  return (
                    // 처음에는 참석 신청만 펼쳐 두고, 이후 펼침 상태는 브라우저가 관리한다.
                    <details key={group.label} className={`card ${css.group}`} open={group.value === 'attend'}>
                      <summary>
                        <h2>{group.label} {list.length}명</h2>
                        {recording && <span className="small soft">실제 {list.filter((e) => came.includes(e.id)).length}명</span>}
                      </summary>
                      {list.length === 0 && <p className="soft">없음</p>}
                      <ul className={css.list}>
                        {list.map((e) => {
                          const here = came.includes(e.id)
                          return (
                            <li key={e.id}>
                              {recording ? (
                                <label>
                                  <input type="checkbox" checked={here} onChange={() => toggle(e.id)} />
                                  {e.name}
                                  {here !== (group.value === 'attend') && (
                                    <span className={`tag ${here ? 'edit' : 'no'}`}>{group.differs}</span>
                                  )}
                                </label>
                              ) : e.name}
                            </li>
                          )
                        })}
                      </ul>
                    </details>
                  )
                })}
              </div>
              {recording && (
                <div className={`card ${css.save}`}>
                  <p role="status">신청 {applied.length}명 → 실제 <b>{came.length}명</b>
                    <span className="small soft">{confirmed ? '확정했습니다' : saved ? '바꾼 내용을 확정해 주세요' : '아직 확정 전입니다'}</span></p>
                  <button type="button" className="btn primary" disabled={confirmed} onClick={() => confirmResult(date, meal, came)}>
                    {confirmed ? '확정됨' : '결과 확정'}
                  </button>
                </div>
              )}
            </>
          )}
    </div>
  )
}
