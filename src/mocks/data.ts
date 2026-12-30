/**
 * 화면 확인용 임시 데이터. 실제 직원·식단과 관련이 없으며 어디에도 저장되지 않는다.
 * 실제 데이터 연동 시 이 폴더를 통째로 제거한다.
 */
import { addDays, localToday, oneYearBefore } from '../lib/date'
import { MEALS, mealKey } from '../lib/mealRules'
import type {
  AttendanceRecord, ChefAbsence, Employee, FoodNotice, GuestPost, MealRequest, Menu, OvertimeRequest, ShoppingItem,
} from '../types'

/** 앱을 연 날. 예시 데이터는 모두 이 날을 기준으로 만들어 언제 열어도 오늘 자료가 있다. */
export const DEMO_TODAY = localToday()
const day = (offset: number) => addDays(DEMO_TODAY, offset)
/** 예시 식단과 참석 결과를 만들어 두는 지난 날짜 수 */
const PAST_DAYS = 30

export const DEMO_TIMES = [
  { time: '08:30', label: '08:30 점심 마감 전' },
  { time: '10:00', label: '10:00 점심 마감 후' },
  { time: '15:30', label: '15:30 저녁 마감 전' },
  { time: '16:30', label: '16:30 저녁 마감 후' },
  { time: '21:30', label: '21:30 저녁 식사 후' },
]

const PROFILES = ['rice', 'egg', 'carrot', 'fish', 'tomato', 'mushroom']
export const employees: Employee[] = [
  '이서연', '김민수', '김민수2', '박지훈', '최유진', '정하늘', '강도윤', '조은비', '윤재호', '장수빈',
  '임태양', '한소희', '오준서', '서지안', '신동현', '권나래', '황시우', '안예린', '송민재', '류하은',
  '전우진', '홍다은', '고은성', '문채원', '배성민',
].map((name, i) => ({ id: `e${i + 1}`, name, profileId: PROFILES[i % PROFILES.length] }))

export const CURRENT_EMPLOYEE_ID = 'e1'
/** 명단에는 있지만 아직 가입하지 않은 이름 (회원가입 화면 시연용) */
export const unregisteredNames = ['한지우', '노태민']

const LUNCHES = [
  ['잡곡밥', '소고기미역국', '제육볶음', '두부조림', '배추김치'],
  ['쌀밥', '된장찌개', '고등어구이', '시금치나물', '깍두기'],
  ['비빔밥', '콩나물국', '달걀프라이', '오이무침', '열무김치'],
  ['카레라이스', '유부된장국', '돈가스', '양배추샐러드', '단무지'],
  ['흑미밥', '순두부찌개', '닭갈비', '감자채볶음', '배추김치'],
]
const DINNERS = [
  ['쌀밥', '북엇국', '간장불고기', '어묵볶음', '배추김치'],
  ['잔치국수', '주먹밥', '김치전', '단무지무침'],
  ['잡곡밥', '김치찌개', '달걀말이', '멸치볶음', '구운 김'],
  ['쌀밥', '맑은 뭇국', '오징어볶음', '숙주나물', '깍두기'],
]

/** 실제 사진 대신 쓰는 예시 그림 */
const samplePhotos = (label: string, count: number) => ['#cfdcd4', '#e6d9c0', '#d3dae6'].slice(0, count).map((color, i) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><rect width="640" height="360" fill="${color}"/><text x="320" y="190" text-anchor="middle" font-family="sans-serif" font-size="32" fill="#33463c">${label} 예시 사진 ${i + 1}</text></svg>`)}`)

function buildMenus(): Menu[] {
  const menus: Menu[] = []
  for (let i = 1; i <= PAST_DAYS; i++) {
    const date = day(i - PAST_DAYS - 1)
    menus.push(
      { date, meal: 'lunch', status: 'published', items: LUNCHES[i % 5], publishedAt: `${addDays(date, -1)} 17:20`, photos: [] },
      { date, meal: 'dinner', status: 'published', items: DINNERS[i % 4], publishedAt: `${date} 08:10`, photos: [] },
    )
  }
  menus.push(
    {
      date: DEMO_TODAY, meal: 'lunch', status: 'published', photos: samplePhotos('점심', 3),
      items: ['흑미밥', '소고기뭇국', '닭갈비', '감자채볶음', '배추김치'],
      comment: '닭갈비는 덜 맵게 준비했어요. 매운 양념은 따로 두겠습니다.',
      publishedAt: `${day(-1)} 17:20`, editedAt: `${DEMO_TODAY} 07:50`,
    },
    {
      date: DEMO_TODAY, meal: 'dinner', status: 'published', photos: samplePhotos('저녁', 1),
      items: ['쌀밥', '김치찌개', '달걀말이', '멸치볶음', '구운 김'],
      publishedAt: `${DEMO_TODAY} 08:10`,
    },
    // 임시 저장: 직원 화면에는 '메뉴 등록 전'으로만 보여야 한다.
    { date: day(1), meal: 'lunch', status: 'draft', photos: [], items: ['카레라이스', '유부된장국', '돈가스'] },
  )
  return menus
}
export const initialMenus = buildMenus()

export type RequestMap = Record<string, Record<string, MealRequest>>
export function buildRequests(): RequestMap {
  const map: RequestMap = {}
  ;[DEMO_TODAY, addDays(DEMO_TODAY, 1)].forEach((date, d) =>
    MEALS.forEach((meal, m) => {
      const entry: Record<string, MealRequest> = {}
      employees.forEach((e, i) => {
        if (e.id === CURRENT_EMPLOYEE_ID) return
        const n = (i * 7 + m * 3 + d * 5) % 10
        if (n < (d ? 4 : 6)) entry[e.id] = 'attend'
        else if (n < 8 - d) entry[e.id] = 'absent'
      })
      map[mealKey(date, meal)] = entry
    }),
  )
  map[mealKey(DEMO_TODAY, 'lunch')][CURRENT_EMPLOYEE_ID] = 'attend'
  return map
}

/** 요리사가 쉬는 날. 식단과 식사 신청은 없지만 식당은 언제나 이용할 수 있다. */
export const chefDaysOff = [day(3)]
/** 요리사가 하루 중 잠시 자리를 비우는 시간 */
export const absences: ChefAbsence[] = [
  { date: day(2), time: '14:00~17:00', note: '외부 교육으로 자리를 비웁니다. 저녁은 정상 운영합니다.' },
]

export const initialNotice: FoodNotice = {
  id: 1, date: DEMO_TODAY, at: '08:00',
  ok: ['냉장고 왼쪽 칸의 반찬', '전기밥솥에 남은 밥', '컵라면'],
  no: ['냉장고 아래 칸의 돈가스 (내일 점심 재료)', '큰 냄비의 육수'],
}
export const initialOvertime: OvertimeRequest[] = [
  { employeeId: 'e4', date: DEMO_TODAY, time: '20:15' },
  { employeeId: 'e9', date: DEMO_TODAY, time: '21:45' },
]

export const POST_COLORS = [
  { value: '#ffe58a', name: '노랑' },
  { value: '#ffc9bd', name: '살구' },
  { value: '#c5e8b7', name: '연두' },
  { value: '#bfe0f5', name: '하늘' },
  { value: '#dccff3', name: '보라' },
]
export const initialPosts: GuestPost[] = [
  ['e5', '오늘 미역국 정말 맛있었어요. 잘 먹었습니다!', 0, DEMO_TODAY, false],
  ['e1', '감자채볶음 또 해주세요', 2, DEMO_TODAY, false],
  ['e8', '김치전에 막걸리 생각났어요', 1, day(-1), true],
  ['e3', '주말에도 따뜻한 밥 감사합니다', 3, day(-1), false],
  ['e12', '다음 주에 비빔밥 한 번 부탁드려요', 4, day(-2), false],
  ['e1', '돈가스 최고!', 0, day(-3), true],
  ['e17', '국이 조금 짰어요. 그래도 맛있게 먹었습니다', 3, day(-4), false],
  ['e20', '다음 달에도 잘 부탁드려요 요리사님', 2, day(-5), false],
].map(([authorId, text, color, createdOn, edited], i) => ({
  id: `p${100 - i}`, authorId, text, color: POST_COLORS[color as number].value, createdOn, edited,
}) as GuestPost)

/** 로그인한 직원의 최근 1년 실제 참석 기록 (어제까지 확정된 것으로 가정) */
function buildMyRecords(): AttendanceRecord[] {
  const list: AttendanceRecord[] = []
  let i = 0
  for (let date = oneYearBefore(DEMO_TODAY); date < DEMO_TODAY; date = addDays(date, 1), i++) {
    const seed = (i * 37 + 11) % 100
    if (seed < 68) list.push({ date, meal: 'lunch' })
    if (seed % 10 < 3) list.push({ date, meal: 'dinner' })
  }
  return list
}
export const initialRecords = buildMyRecords()

/** 식사별로 실제 온 직원 id. 사전 신청과 따로 보관한다. */
export type ResultMap = Record<string, string[]>
/** 지난 날짜의 신청과 확정된 결과. 로그인한 직원은 이용 기록과 맞춘다. */
function buildPast() {
  const requests: RequestMap = {}
  const results: ResultMap = {}
  for (let d = 1; d <= PAST_DAYS; d++) {
    const date = day(d - PAST_DAYS - 1)
    MEALS.forEach((meal, m) => {
      const key = mealKey(date, meal)
      requests[key] = {}
      results[key] = []
      employees.forEach((e, i) => {
        const n = (i * 7 + m * 3 + d * 11) % 25
        const mine = e.id === CURRENT_EMPLOYEE_ID
        const came = mine ? initialRecords.some((r) => r.date === date && r.meal === meal) : n < 14 || n === 16 || n === 22
        if (mine ? came : n < 15) requests[key][e.id] = 'attend'
        else if (mine || n < 20) requests[key][e.id] = 'absent'
        if (came) results[key].push(e.id)
      })
    })
  }
  return { requests, results }
}
export const past = buildPast()
/** 시간 외 식사는 참석 횟수와 별도로 표시한다. */
export const myOvertimeDates = [day(-75), day(-39), day(-20), day(-6)]

export const initialShopping: ShoppingItem[] = ([
  [day(-1), '소고기 양지', '2kg', true],
  [day(-1), '무', '3개', true],
  [day(-1), '참기름', '1병', false],
  [DEMO_TODAY, '돈가스용 등심', '5kg', false],
  [DEMO_TODAY, '카레 가루', '2봉', false],
  [DEMO_TODAY, '양배추', '4통', false],
  [DEMO_TODAY, '달걀', '3판', true],
] as const).map(([date, name, amount, done], i) => ({ id: i + 1, date, name, amount, done }))
