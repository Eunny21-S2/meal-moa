/** 프로토타입용 메모리 상태. 새로고침하면 초기화되며 서버로 전송하지 않는다. */
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { localToday } from '../lib/date'
import { canRecordResult, MEALS, mealKey, POST_DAILY_LIMIT, POST_MAX_LENGTH, requestPhase, textLength, type Now } from '../lib/mealRules'
import {
  buildRequests, chefDaysOff, CURRENT_EMPLOYEE_ID, DEMO_TIMES, employees,
  initialMenus, initialNotice, initialOvertime, initialPosts, initialRecords, initialShopping, past, type RequestMap, type ResultMap,
} from '../mocks/data'
import type { AttendanceRecord, FoodNotice, GuestPost, MealRequest, MealType, Menu, MenuDraft, OvertimeRequest, Role, ShoppingItem } from '../types'

/** 앱을 열어 둔 채 자정이 지나거나, 화면을 껐다 다음 날 켜도 오늘이 바뀌게 한다. */
function useToday() {
  const [today, setToday] = useState(localToday)
  useEffect(() => {
    const check = () => setToday(localToday())
    const timer = setInterval(check, 30_000)
    document.addEventListener('visibilitychange', check)
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', check) }
  }, [])
  return today
}

function useDemoState() {
  const today = useToday()
  const [role, setRole] = useState<Role | null>(null)
  const [time, setTime] = useState(DEMO_TIMES[0].time)
  const [requests, setRequests] = useState<RequestMap>(() => ({ ...past.requests, ...buildRequests() }))
  /** 요리사가 확정한 실제 참석 결과와, 확정하기 전 입력 */
  const [results, setResults] = useState<ResultMap>(past.results)
  const [resultDrafts, setResultDrafts] = useState<ResultMap>({})
  /** 요리사가 알림을 마지막으로 확인했을 때의 신청 상태 */
  const [seenRequests, setSeenRequests] = useState<RequestMap>(requests)
  const [menus, setMenus] = useState<Menu[]>(initialMenus)
  /** 요리사가 입력 중인 식단. 확정하기 전에는 직원에게 보이지 않는다. */
  const [menuDrafts, setMenuDrafts] = useState<Record<string, MenuDraft>>({})
  /** 요리사가 고르는 중인 사진. 저장하기 전에는 직원에게 보이지 않는다. */
  const [photoDrafts, setPhotoDrafts] = useState<Record<string, string[]>>({})
  const [posts, setPosts] = useState<GuestPost[]>(initialPosts)
  const [overtime, setOvertimeList] = useState<OvertimeRequest[]>(initialOvertime)
  const [notice, setNotice] = useState<FoodNotice | undefined>(initialNotice)
  const [noticeDraft, setNoticeDraft] = useState<Pick<FoodNotice, 'ok' | 'no'> | null>(null)
  /** 직원이 메인 화면 팝업에서 확인한 마지막 공지 */
  const [seenNoticeId, setSeenNoticeId] = useState<number | null>(null)
  const [shopping, setShopping] = useState<ShoppingItem[]>(initialShopping)
  const [seenMenus, setSeenMenus] = useState<string[]>([])
  const [profileId, setProfileId] = useState(employees[0].profileId)

  const now: Now = { date: today, time }
  const me = { ...employees[0], profileId }
  const postsToday = posts.filter((p) => p.authorId === me.id && p.createdOn === now.date).length
  const validText = (text: string) => text.trim() !== '' && textLength(text.trim()) <= POST_MAX_LENGTH

  const attendees = (map: RequestMap, meal: MealType) =>
    employees.filter((e) => map[mealKey(now.date, meal)]?.[e.id] === 'attend').map((e) => e.name)
  const attendanceChanges = MEALS.map((meal) => {
    const before = attendees(seenRequests, meal)
    const after = attendees(requests, meal)
    return {
      meal, before: before.length, after: after.length,
      joined: after.filter((name) => !before.includes(name)),
      left: before.filter((name) => !after.includes(name)),
    }
  }).filter((c) => c.before !== c.after)

  /** 내 이용 기록. 요리사가 확정한 결과가 있는 식사는 그 결과를 따른다. */
  const myRecords: AttendanceRecord[] = [
    ...initialRecords.filter((r) => !(mealKey(r.date, r.meal) in results)),
    ...Object.entries(results).filter(([, ids]) => ids.includes(me.id)).map(([key]) => {
      const [date, meal] = key.split(':')
      return { date, meal: meal as MealType }
    }),
  ].sort((a, b) => a.date.localeCompare(b.date) || MEALS.indexOf(a.meal) - MEALS.indexOf(b.meal))

  const foodNotice = notice?.date === now.date ? notice : undefined

  return {
    myRecords,
    role, setRole, time, setTime, now, me, setProfileId, requests, posts, overtime, postsToday,
    findEmployee: (id: string) => (id === me.id ? me : employees.find((e) => e.id === id)),

    /** 직원에게 보이는 식단. 공개 전 내용은 절대 넘기지 않는다. */
    publicMenu: (date: string, meal: MealType): Menu | undefined => {
      const menu = menus.find((m) => m.date === date && m.meal === meal)
      return menu?.status === 'published' ? menu : undefined
    },
    menus,
    menuDrafts,
    setMenuDraft: (date: string, meal: MealType, draft: MenuDraft) =>
      setMenuDrafts((prev) => ({ ...prev, [mealKey(date, meal)]: draft })),
    /** 식단을 확정해 직원에게 공개한다. 공개한 메뉴를 바꾸면 수정 시각과 최초 공개 메뉴를 남긴다. */
    confirmMenu: (date: string, meal: MealType, value: Pick<Menu, 'items' | 'comment'>) => {
      if (value.items.length === 0 || chefDaysOff.includes(date)) return
      const at = `${now.date} ${now.time}`
      const old = menus.find((m) => m.date === date && m.meal === meal)
      const next: Menu = old?.status === 'published'
        ? { ...old, ...value, ...(old.items.join('\n') !== value.items.join('\n') && { editedAt: at, firstItems: old.firstItems ?? old.items }) }
        : { date, meal, ...value, photos: old?.photos ?? [], status: 'published', publishedAt: at }
      setMenus((prev) => [...prev.filter((m) => m !== old), next])
      setMenuDrafts(({ [mealKey(date, meal)]: _done, ...rest }) => rest)
    },
    photoDrafts,
    setPhotoDraft: (date: string, meal: MealType, photos: string[]) =>
      setPhotoDrafts((prev) => ({ ...prev, [mealKey(date, meal)]: photos })),
    /** 사진만 바꾼다. 메뉴의 수정 표시는 남기지 않는다. 식단보다 먼저 올리면 메뉴가 빈 초안으로 보관했다가 식단과 함께 공개한다. */
    savePhotos: (date: string, meal: MealType, photos: string[]) => {
      if (date < now.date || chefDaysOff.includes(date)) return
      setMenus((prev) => (prev.some((m) => m.date === date && m.meal === meal)
        ? prev.map((m) => (m.date === date && m.meal === meal ? { ...m, photos } : m))
        : [...prev, { date, meal, status: 'draft', items: [], photos }]))
      setPhotoDrafts(({ [mealKey(date, meal)]: _done, ...rest }) => rest)
    },
    isNew: (menu: Menu) => menu.date >= now.date && !seenMenus.includes(mealKey(menu.date, menu.meal)),
    markSeen: (key: string) => setSeenMenus((prev) => (prev.includes(key) ? prev : [...prev, key])),

    myRequest: (date: string, meal: MealType): MealRequest | undefined =>
      requests[mealKey(date, meal)]?.[CURRENT_EMPLOYEE_ID],
    setMyRequest: (date: string, meal: MealType, value: MealRequest) => {
      if (chefDaysOff.includes(date) || requestPhase(date, meal, now) !== 'open') return
      const key = mealKey(date, meal)
      setRequests((prev) => ({ ...prev, [key]: { ...prev[key], [CURRENT_EMPLOYEE_ID]: value } }))
    },

    results,
    resultDrafts,
    setResultDraft: (date: string, meal: MealType, ids: string[]) =>
      setResultDrafts((prev) => ({ ...prev, [mealKey(date, meal)]: ids })),
    /** 신청 내용은 그대로 두고 실제 참석 결과만 저장한다. */
    confirmResult: (date: string, meal: MealType, ids: string[]) => {
      if (chefDaysOff.includes(date) || !canRecordResult(date, meal, now)) return
      const key = mealKey(date, meal)
      setResults((prev) => ({ ...prev, [key]: ids }))
      setResultDrafts(({ [key]: _done, ...rest }) => rest)
    },

    /** 요리사가 아직 확인하지 않은 오늘 참석 인원 변경 */
    attendanceChanges,
    markAttendanceSeen: () => setSeenRequests(requests),

    shopping,
    addShopping: (date: string, value: Pick<ShoppingItem, 'name' | 'amount'>) =>
      setShopping((prev) => [...prev, { ...value, id: Date.now(), date, done: false }]),
    updateShopping: (id: number, value: Partial<Omit<ShoppingItem, 'id'>>) =>
      setShopping((prev) => prev.map((s) => (s.id === id ? { ...s, ...value } : s))),
    removeShopping: (id: number) => setShopping((prev) => prev.filter((s) => s.id !== id)),
    restoreShopping: (item: ShoppingItem) => setShopping((prev) => [...prev, item]),

    addPost: (text: string, color: string) => {
      if (!validText(text) || postsToday >= POST_DAILY_LIMIT) return
      setPosts((prev) => [
        { id: crypto.randomUUID(), authorId: me.id, text: text.trim(), color, createdOn: now.date, edited: false },
        ...prev,
      ])
    },
    editPost: (id: string, text: string, color: string) => {
      if (!validText(text)) return
      setPosts((prev) =>
        prev.map((p) => (p.id === id && p.authorId === me.id ? { ...p, text: text.trim(), color, edited: true } : p)),
      )
    },

    foodNotice,
    noticeIsNew: foodNotice !== undefined && foodNotice.id !== seenNoticeId,
    markNoticeSeen: () => setSeenNoticeId(foodNotice?.id ?? null),
    noticeDraft,
    setNoticeDraft,
    publishNotice: (value: Pick<FoodNotice, 'ok' | 'no'>) => {
      if (value.ok.length + value.no.length === 0) return
      setNotice({ ...value, id: Date.now(), date: now.date, at: now.time })
      setNoticeDraft(null)
    },
    /** 직원 화면에서만 내리고, 적은 내용은 입력 칸에 남겨 다시 올릴 수 있게 한다. */
    removeNotice: () => {
      if (foodNotice) setNoticeDraft((prev) => prev ?? { ok: [...foodNotice.ok, ''], no: [...foodNotice.no, ''] })
      setNotice(undefined)
    },

    setOvertimeAte: (employeeId: string, ate: boolean) =>
      setOvertimeList((prev) => prev.map((o) =>
        (o.employeeId === employeeId && o.date === now.date && o.time <= now.time ? { ...o, ate } : o))),
    myOvertime: overtime.find((o) => o.employeeId === me.id && o.date === now.date),
    /** 당일 신청만 가능하므로 날짜는 항상 오늘이다. null이면 취소한다. */
    setMyOvertime: (value: string | null) => {
      if (value !== null && value < now.time) return
      setOvertimeList((prev) => {
        const others = prev.filter((o) => o.employeeId !== me.id)
        return value === null ? others : [...others, { employeeId: me.id, date: now.date, time: value }]
      })
    },
  }
}

const DemoContext = createContext<ReturnType<typeof useDemoState> | null>(null)

export function DemoProvider({ children }: { children: ReactNode }) {
  return <DemoContext value={useDemoState()}>{children}</DemoContext>
}

export function useDemo() {
  const value = useContext(DemoContext)
  if (!value) throw new Error('DemoProvider 안에서만 사용할 수 있습니다.')
  return value
}
