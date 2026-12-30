import { useDemo } from '../../app/DemoContext'
import { longDate } from '../../lib/date'
import css from './Chef.module.css'
import { cleanLines, LineInputs } from './LineInputs'

export function ChefOvertimePage() {
  const { now, overtime, setOvertimeAte, findEmployee, foodNotice, noticeDraft, setNoticeDraft, publishNotice, removeNotice } = useDemo()
  const visitors = overtime.filter((o) => o.date === now.date).sort((a, b) => a.time.localeCompare(b.time))

  const draft = noticeDraft ?? {
    ok: foodNotice?.ok.length ? foodNotice.ok : [''],
    no: foodNotice?.no.length ? foodNotice.no : [''],
  }
  const ok = cleanLines(draft.ok)
  const no = cleanLines(draft.no)
  const posted = foodNotice !== undefined && ok.join('\n') === foodNotice.ok.join('\n') && no.join('\n') === foodNotice.no.join('\n')

  return (
    <div className="stack">
      <h1>시간 외·음식 공지 <span className="soft">{longDate(now.date)}</span></h1>
      <div className={css.cards}>
        <section className="card stack" aria-labelledby="notice-title">
          <div>
            <h2 id="notice-title">음식 공지</h2>
            <p className={`small soft ${css.lead}`}>직원이 메인 화면을 열면 팝업으로 보입니다. 오늘 하루만 표시됩니다.</p>
          </div>
          <h3 className={css.linesTitle}>먹어도 되는 음식</h3>
          <LineInputs label="되는 음식" lines={draft.ok} onChange={(lines) => setNoticeDraft({ ...draft, ok: lines })} />
          <h3 className={css.linesTitle}>먹으면 안 되는 음식</h3>
          <LineInputs label="안 되는 음식" lines={draft.no} onChange={(lines) => setNoticeDraft({ ...draft, no: lines })} />
          <div className={css.actions}>
            <button type="button" className="btn primary" disabled={posted || ok.length + no.length === 0}
              onClick={() => publishNotice({ ok, no })}>{posted ? '공지됨' : foodNotice ? '다시 공지' : '공지하기'}</button>
            {foodNotice && <button type="button" className="btn" onClick={removeNotice}>공지 내리기</button>}
          </div>
          <p className="small soft" role="status">
            {posted ? `오늘 ${foodNotice.at}에 등록해 직원 화면에 보이고 있습니다.`
              : foodNotice ? '바꾼 내용은 다시 공지해야 반영되며, 이미 본 직원에게도 팝업이 다시 뜹니다.'
                : '아직 직원에게 보이는 공지가 없습니다.'}
          </p>
        </section>

        <section className="card stack" aria-labelledby="visitor-title">
          <div>
            <h2 id="visitor-title">오늘 방문 예정자 {visitors.length}명</h2>
            <p className={`small soft ${css.lead}`}>예정 시각이 지나면 실제로 식사한 사람을 체크할 수 있습니다.</p>
          </div>
          {visitors.length === 0 && <p className="soft">방문 예정자가 없습니다.</p>}
          <ul className={css.visitors}>
            {visitors.map((o) => (
              <li key={o.employeeId}>
                <label>
                  <input type="checkbox" checked={o.ate ?? false} disabled={now.time < o.time}
                    onChange={(e) => setOvertimeAte(o.employeeId, e.target.checked)} />
                  <b>{o.time}</b> {findEmployee(o.employeeId)?.name}
                  <span className={`tag ${o.ate ? 'ok' : now.time < o.time ? '' : 'edit'}`}>{o.ate ? '식사함' : now.time < o.time ? '방문 전' : '확인 필요'}</span>
                </label>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}
