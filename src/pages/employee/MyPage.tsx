import { useState } from 'react'
import { useDemo } from '../../app/DemoContext'
import { Avatar, PROFILES } from '../../components/Avatar'
import { Segments } from '../../components/ui'
import {
  addDays, addMonths, dayOfMonth, endOfMonth, longDate, monthWeeks, oneYearBefore, shortDate, startOfMonth, startOfWeek,
} from '../../lib/date'
import { MEAL_LABEL } from '../../lib/mealRules'
import { myOvertimeDates } from '../../mocks/data'
import type { AttendanceRecord } from '../../types'
import css from './MyPage.module.css'

export function MyPage() {
  const { now, me, myRecords, myOvertime, setProfileId } = useDemo()
  const [mode, setMode] = useState<'week' | 'month'>('week')
  const [week, setWeek] = useState(startOfWeek(now.date))
  const [month, setMonth] = useState(startOfMonth(now.date))

  const oldest = oneYearBefore(now.date)
  const from = mode === 'week' ? week : month
  const to = mode === 'week' ? addDays(week, 6) : endOfMonth(month)
  const inRange = (date: string) => date >= from && date <= to
  const records = myRecords.filter((r) => inRange(r.date))
  const overtime = [...myOvertimeDates, ...(myOvertime?.ate ? [myOvertime.date] : [])].filter(inRange)
  const move = (step: number) =>
    mode === 'week' ? setWeek(addDays(week, step * 7)) : setMonth(addMonths(month, step))
  const unit = mode === 'week' ? '주' : '달'
  const title = mode === 'week' ? `${shortDate(from)} ~ ${shortDate(to)}` : `${from.slice(0, 4)}년 ${Number(from.slice(5, 7))}월`

  return (
    <div className="stack">
      <h1>마이페이지</h1>

      <section className="card stack" aria-labelledby="profile-title">
        <div className="row"><Avatar id={me.profileId} size={52} /><h2 id="profile-title">{me.name}</h2></div>
        <div className={css.profiles} role="group" aria-label="프로필 이미지 선택">
          {PROFILES.map((p) => (
            <button key={p.id} type="button" aria-pressed={p.id === me.profileId} aria-label={p.name} onClick={() => setProfileId(p.id)}>
              <Avatar id={p.id} size={44} />
            </button>
          ))}
        </div>
      </section>

      <section className="stack" aria-labelledby="history-title">
        <div className={`edge ${css.historyHead}`}><h2 id="history-title">나의 이용 기록</h2>
          <p className={`small soft ${css.lead}`}>요리사가 확정한 실제 참석 기준이며, 점심과 저녁을 각각 1회로 셉니다. 최근 1년까지 볼 수 있습니다.</p></div>
        <Segments label="조회 단위" value={mode} onChange={setMode} options={[{ value: 'week', label: '주간' }, { value: 'month', label: '월간' }]} />
        <div className="card stack">
          <div className="row between">
            <button className="btn" type="button" disabled={from <= oldest} onClick={() => move(-1)} aria-label={`이전 ${unit}`}>‹</button>
            <b aria-live="polite">{title}</b>
            <button className="btn" type="button" disabled={to >= now.date} onClick={() => move(1)} aria-label={`다음 ${unit}`}>›</button>
          </div>
          <div className={css.totals}>
            <p>총 참석<b>{records.length}회</b></p>
            <p className="soft">시간 외 식사 (별도)<b>{overtime.length}회</b></p>
          </div>
          {mode === 'month' && <WeeklyBars monthStart={month} records={records} />}
          <div>
            <h3 className={css.datesTitle}>참석한 날짜</h3>
            <DateList records={records} />
            {overtime.length > 0 && <p className="small soft">시간 외 식사: {overtime.map(longDate).join(', ')}</p>}
          </div>
        </div>
      </section>
    </div>
  )
}

/** 월요일 시작 주차별 참석 횟수. 아래 날짜 목록이 같은 내용을 글자로 제공한다. */
function WeeklyBars({ monthStart, records }: { monthStart: string; records: AttendanceRecord[] }) {
  const weeks = monthWeeks(monthStart).map((w) => ({
    ...w, count: records.filter((r) => r.date >= w.from && r.date <= w.to).length,
  }))
  const max = Math.max(1, ...weeks.map((w) => w.count))
  return (
    <figure>
      <figcaption><h3>주차별 참석 횟수</h3></figcaption>
      <ol className={css.bars}>
        {weeks.map((w, i) => {
          const range = `${shortDate(w.from)}~${dayOfMonth(w.to)}`
          return (
            <li key={w.from} tabIndex={0} aria-label={`${i + 1}주차 ${range} ${w.count}회`}>
              <span className={css.tip} aria-hidden="true">{range} · {w.count}회</span>
              <div className={css.plot} aria-hidden="true"><b>{w.count}</b><i style={{ height: `${(w.count / max) * 120}px` }} /></div>
              <span aria-hidden="true">{i + 1}주</span>
            </li>
          )
        })}
      </ol>
    </figure>
  )
}

function DateList({ records }: { records: AttendanceRecord[] }) {
  const days = [...new Set(records.map((r) => r.date))].sort().reverse()
  if (days.length === 0) return <p className="soft">아직 확정된 참석 기록이 없습니다.</p>
  return (
    <ul className={css.dates}>
      {days.map((d) => (
        <li key={d}>{longDate(d)}<span>{records.filter((r) => r.date === d).map((r) => MEAL_LABEL[r.meal]).join(', ')}</span></li>
      ))}
    </ul>
  )
}
