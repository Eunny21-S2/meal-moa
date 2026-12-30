import { useDemo } from '../../app/DemoContext'
import { mealKey } from '../../lib/mealRules'
import type { MealType } from '../../types'

export function MenuStatus({ date, meal }: { date: string; meal: MealType }) {
  const { menus, menuDrafts } = useDemo()
  const menu = menus.find((m) => m.date === date && m.meal === meal)
  const writing = mealKey(date, meal) in menuDrafts
  if (menu?.status === 'published') {
    return writing ? <span className="tag edit">수정 중</span> : <span className="tag ok">공개</span>
  }
  // 사진만 먼저 올린 식단은 메뉴가 비어 있으므로 아직 미작성이다.
  return menu?.items.length || writing ? <span className="tag edit">작성 중</span> : <span className="tag">미작성</span>
}
