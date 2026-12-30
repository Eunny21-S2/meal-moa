import { useDemo } from '../../app/DemoContext'
import { RequestTag } from '../../components/ui'
import { addDays, longDate } from '../../lib/date'
import { DEADLINE_LABEL, MEAL_LABEL, requestPhase } from '../../lib/mealRules'
import type { MealType } from '../../types'
import css from './RequestButtons.module.css'

/** 식사 참석·불참 신청. small은 메인 화면의 메뉴 카드에 붙이는 작은 버튼이다. */
export function RequestButtons({ date, meal, small }: { date: string; meal: MealType; small?: boolean }) {
  const { now, myRequest, setMyRequest } = useDemo()
  const phase = requestPhase(date, meal, now)
  const mine = myRequest(date, meal)
  const name = `${date === addDays(now.date, 1) ? '내일 ' : ''}${MEAL_LABEL[meal]}`
  const buttons = (
    <div className={`${css.choice} ${small ? css.small : ''}`} role="group" aria-label={`${name} 신청`}>
      {(['attend', 'absent'] as const).map((v) => (
        <button key={v} type="button" aria-pressed={mine === v} disabled={phase !== 'open'}
          className={css[v]} onClick={() => setMyRequest(date, meal, v)}>
          {v === 'attend' ? '참석' : '불참'}
        </button>
      ))}
    </div>
  )
  if (small) return buttons
  return (
    <>
      <div className="row between"><h2>{name} 신청</h2><RequestTag value={mine} /></div>
      {buttons}
      <p className="small soft" role="status">
        {phase === 'open' && `${longDate(date)} ${DEADLINE_LABEL[meal]}에 마감합니다. 그 전까지 바꿀 수 있어요.`}
        {phase === 'closed' && '신청이 마감되어 변경할 수 없습니다.'}
        {phase === 'notYet' && `${longDate(addDays(date, -1))}부터 신청할 수 있습니다.`}
      </p>
    </>
  )
}
