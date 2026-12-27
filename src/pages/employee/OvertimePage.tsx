import { useState } from 'react'
import { useDemo } from '../../app/DemoContext'
import { WheelPicker } from '../../components/WheelPicker'
import { longDate } from '../../lib/date'
import { overtimeNotice } from '../../mocks/data'
import css from './OvertimePage.module.css'

const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'))
const MINUTES = ['00', '15', '30', '45']

export function OvertimePage() {
  const { now, myOvertime, setMyOvertime } = useDemo()
  const [picked, setPicked] = useState(myOvertime?.time ?? '19:00')

  // 이미 지난 시각은 목록에서 뺀다. 시연용 시각은 항상 23:45 이전이다.
  const minutesFor = (h: string) => MINUTES.filter((m) => `${h}:${m}` >= now.time)
  const hours = HOURS.filter((h) => minutesFor(h).length > 0)
  const [wantHour, wantMinute] = picked.split(':')
  const hour = hours.includes(wantHour) ? wantHour : hours[0]
  const minutes = minutesFor(hour)
  const minute = minutes.includes(wantMinute) ? wantMinute : minutes[0]
  const time = `${hour}:${minute}`

  const passed = myOvertime !== undefined && myOvertime.time < now.time

  return (
    <div className="stack">
      <h1>시간 외 식사</h1>
      <div className={css.columns}>
        <section className="card stack" aria-labelledby="ot-title">
          <div>
            <h2 id="ot-title">오늘 방문 예정 신청</h2>
            <p className="soft">{longDate(now.date)} 당일만 신청할 수 있습니다.</p>
          </div>
          <p role="status" className={css.status}>
            {myOvertime ? <><span className="tag ok">신청됨</span> <b>{myOvertime.time}</b> 방문 예정</> : <span className="tag">미신청</span>}
          </p>
          {passed ? <p className="soft">예정 시각이 지나 변경할 수 없습니다.</p> : (
            <>
              <div className={css.wheels}>
                <WheelPicker label="방문 시" unit="시" options={hours} value={hour} onChange={(h) => setPicked(`${h}:${minute}`)} />
                <WheelPicker label="방문 분" unit="분" options={minutes} value={minute} onChange={(m) => setPicked(`${hour}:${m}`)} />
              </div>
              <p className="small soft">위아래로 움직여 시간을 고르세요.</p>
              <div className="row">
                <button type="button" className="btn primary" disabled={myOvertime?.time === time} onClick={() => setMyOvertime(time)}>
                  {time} {myOvertime ? '시간으로 변경' : '방문 신청'}
                </button>
                {myOvertime && <button type="button" className="btn" onClick={() => setMyOvertime(null)}>신청 취소</button>}
              </div>
            </>
          )}
          <p className="small soft">시간 외 식사는 점심·저녁 참석 횟수에 넣지 않고 따로 표시합니다.</p>
        </section>

        <section className="card stack" aria-labelledby="food-title">
          <h2 id="food-title">요리사 음식 안내</h2>
          <div><span className="tag ok">먹어도 돼요</span><ul className={css.list}>{overtimeNotice.ok.map((t) => <li key={t}>{t}</li>)}</ul></div>
          <div><span className="tag no">먹으면 안 돼요</span><ul className={css.list}>{overtimeNotice.no.map((t) => <li key={t}>{t}</li>)}</ul></div>
        </section>
      </div>
    </div>
  )
}
