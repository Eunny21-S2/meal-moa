/** 날짜는 'YYYY-MM-DD' 문자열로 다룬다. 시간대 영향을 피하려고 UTC로만 계산한다. */
const DAY = 86_400_000
const NAMES = ['월', '화', '수', '목', '금', '토', '일']
const toMs = (iso: string) => Date.parse(`${iso}T00:00:00Z`)
const toIso = (ms: number) => new Date(ms).toISOString().slice(0, 10)

/** 사용자 기기의 시간대로 본 오늘 날짜 */
export function localToday() {
  const d = new Date()
  return toIso(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()))
}

export const addDays = (iso: string, days: number) => toIso(toMs(iso) + days * DAY)

/** 월요일 = 0 ... 일요일 = 6 */
export const weekdayIndex = (iso: string) => (new Date(toMs(iso)).getUTCDay() + 6) % 7
export const weekdayName = (iso: string) => NAMES[weekdayIndex(iso)]
export const startOfWeek = (iso: string) => addDays(iso, -weekdayIndex(iso))
export const weekDates = (monday: string) => Array.from({ length: 7 }, (_, i) => addDays(monday, i))

export const dayOfMonth = (iso: string) => Number(iso.slice(8))
export const shortDate = (iso: string) => `${Number(iso.slice(5, 7))}/${dayOfMonth(iso)}`
export const longDate = (iso: string) =>
  `${Number(iso.slice(5, 7))}월 ${dayOfMonth(iso)}일 (${weekdayName(iso)})`

export const startOfMonth = (iso: string) => `${iso.slice(0, 7)}-01`
export function addMonths(monthStart: string, count: number) {
  const d = new Date(toMs(monthStart))
  return toIso(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + count, 1))
}
export const endOfMonth = (monthStart: string) => addDays(addMonths(monthStart, 1), -1)

export function oneYearBefore(iso: string) {
  const d = new Date(toMs(iso))
  return toIso(Date.UTC(d.getUTCFullYear() - 1, d.getUTCMonth(), d.getUTCDate()))
}

/** 월요일 시작 달력 기준으로 한 달을 주차별 구간으로 나눈다. */
export function monthWeeks(monthStart: string) {
  const end = endOfMonth(monthStart)
  const weeks: { from: string; to: string }[] = []
  let from = monthStart
  while (from <= end) {
    const sunday = addDays(startOfWeek(from), 6)
    const to = sunday < end ? sunday : end
    weeks.push({ from, to })
    from = addDays(to, 1)
  }
  return weeks
}
