import { addDays, dayOfMonth, longDate, shortDate, startOfWeek, weekDates, weekdayName } from '../lib/date'
import css from './WeekPicker.module.css'

export function WeekPicker({ date, today, daysOff, onChange }: {
  date: string
  today: string
  /** 요리사가 쉬는 날 */
  daysOff: string[]
  onChange: (date: string) => void
}) {
  const monday = startOfWeek(date)
  return (
    <div className={`card ${css.week}`}>
      <div className="row between">
        <button className="btn" type="button" onClick={() => onChange(addDays(date, -7))} aria-label="이전 주">‹</button>
        <b>{shortDate(monday)} ~ {shortDate(addDays(monday, 6))}</b>
        <button className="btn" type="button" onClick={() => onChange(addDays(date, 7))} aria-label="다음 주">›</button>
      </div>
      <div className={css.days}>
        {weekDates(monday).map((d) => (
          <button key={d} type="button" aria-pressed={d === date} onClick={() => onChange(d)}
            aria-label={`${longDate(d)}${d === today ? ' 오늘' : ''}${daysOff.includes(d) ? ' 요리사 휴무' : ''}`}>
            <span>{weekdayName(d)}</span><b>{dayOfMonth(d)}</b>
            <small>{daysOff.includes(d) ? '휴무' : d === today ? '오늘' : '\u00a0'}</small>
          </button>
        ))}
      </div>
    </div>
  )
}
