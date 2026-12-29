import { useDemo } from '../../app/DemoContext'
import { Dialog } from '../../components/Dialog'
import { MEAL_LABEL, mealKey } from '../../lib/mealRules'
import { employees } from '../../mocks/data'
import type { MealType } from '../../types'
import css from './Chef.module.css'

export function AttendeesDialog({ date, meal, onClose }: { date: string; meal: MealType; onClose: () => void }) {
  const { requests } = useDemo()
  const map = requests[mealKey(date, meal)] ?? {}
  return (
    <Dialog title={`${MEAL_LABEL[meal]} 신청 명단`} onClose={onClose}>
      <div className={css.people}>
        {([['참석자', 'attend'], ['불참자', 'absent']] as const).map(([label, value]) => {
          const list = employees.filter((e) => map[e.id] === value)
          return (
            <section key={value}>
              <h3>{label} {list.length}명</h3>
              {list.length === 0 && <p className="soft">없음</p>}
              <ul>{list.map((e) => <li key={e.id}>{e.name}</li>)}</ul>
            </section>
          )
        })}
      </div>
    </Dialog>
  )
}
