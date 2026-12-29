import type { MealType } from '../types'
import { addDays } from './date'

export const MEALS: MealType[] = ['lunch', 'dinner']
export const MEAL_LABEL: Record<MealType, string> = { lunch: '점심', dinner: '저녁' }
/** 당일 신청 마감 시각 */
export const DEADLINE: Record<MealType, string> = { lunch: '09:00', dinner: '16:00' }
export const DEADLINE_LABEL: Record<MealType, string> = { lunch: '오전 9시', dinner: '오후 4시' }

/** 실제 참석 결과를 기록할 수 있는 시각 */
export const RESULT_FROM: Record<MealType, string> = { lunch: '15:00', dinner: '21:00' }
export const RESULT_FROM_LABEL: Record<MealType, string> = { lunch: '오후 3시', dinner: '오후 9시' }

export interface Now {
  date: string
  time: string
}
export type RequestPhase = 'notYet' | 'open' | 'closed'

/** 점심·저녁 모두 전날부터 당일 마감 시각 전까지 신청할 수 있다. */
export function requestPhase(date: string, meal: MealType, now: Now): RequestPhase {
  if (date < now.date) return 'closed'
  if (date === now.date) return now.time < DEADLINE[meal] ? 'open' : 'closed'
  return date === addDays(now.date, 1) ? 'open' : 'notYet'
}

export const canRecordResult = (date: string, meal: MealType, now: Now) =>
  date < now.date || (date === now.date && now.time >= RESULT_FROM[meal])

export const mealKey = (date: string, meal: MealType) => `${date}:${meal}`

export const POST_MAX_LENGTH = 40
export const POST_DAILY_LIMIT = 3
export const textLength = (text: string) => [...text].length
