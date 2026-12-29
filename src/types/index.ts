export type Role = 'employee' | 'chef'
export type MealType = 'lunch' | 'dinner'
/** 저장되는 신청 값. 값이 없으면 '미신청'이다. */
export type MealRequest = 'attend' | 'absent'

export interface Employee {
  id: string
  /** 요리사가 등록한 구분 이름 (동명이인은 김민수, 김민수2) */
  name: string
  profileId: string
}

export interface Menu {
  date: string
  meal: MealType
  status: 'draft' | 'published'
  items: string[]
  comment?: string
  publishedAt?: string
  editedAt?: string
  /** 사진 주소 (최대 3) */
  photos: string[]
  /** 공개 후 메뉴를 수정했을 때만 남기는 최초 공개 메뉴 */
  firstItems?: string[]
}

/** 요리사가 확정하기 전의 입력 내용 */
export interface MenuDraft {
  lines: string[]
  comment: string
  photos: string[]
}

export interface GuestPost {
  id: string
  authorId: string
  text: string
  color: string
  createdOn: string
  edited: boolean
}

export interface OvertimeRequest {
  employeeId: string
  date: string
  time: string
  /** 요리사가 확인한 실제 식사 여부 */
  ate?: boolean
}

/** 시간 외에 먹어도 되는 음식과 안 되는 음식. 등록한 날에만 보인다. */
export interface FoodNotice {
  /** 다시 공지하면 바뀐다. 직원이 이미 본 공지인지 구분한다. */
  id: number
  date: string
  at: string
  ok: string[]
  no: string[]
}

/** 요리사가 확정한 실제 참석 결과 */
export interface AttendanceRecord {
  date: string
  meal: MealType
}

export interface ChefAbsence {
  date: string
  time: string
  note: string
}

/** 장보기 재료. 요리사에게만 보인다. */
export interface ShoppingItem {
  id: number
  /** 장 보는 날 */
  date: string
  name: string
  amount: string
  done: boolean
}
