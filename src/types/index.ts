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
  /** 실제 사진 대신 자리만 표시한다 (최대 3) */
  photoCount: number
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
