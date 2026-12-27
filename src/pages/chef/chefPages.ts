import type { IconName } from '../../components/ui'

export interface ChefPage {
  path: string
  title: string
  short: string
  icon: IconName
  /** 모바일 하단 메뉴에 바로 보일지 여부 */
  primary?: boolean
  sections: { title: string; items: string[] }[]
}

/** 요리사 화면 뼈대. 각 구역의 세부 화면은 2차에서 만든다. */
export const CHEF_PAGES: ChefPage[] = [
  { path: '/chef/menus', title: '식단 관리', short: '식단', icon: 'calendar', primary: true, sections: [
    { title: '식단 달력', items: ['날짜별 상태: 공개, 작성 중, 휴무', '날짜를 골라 점심·저녁 식단 작성'] },
    { title: '식단 작성', items: ['점심·저녁 따로 임시 저장, 알리기, 수정', '코멘트 작성', '사진 자리 최대 3장', '식단 링크 복사'] },
    { title: '지난 식단', items: ['최초 공개 메뉴와 최종 메뉴 비교', '최종 메뉴만 수정'] },
  ] },
  { path: '/chef/attendance', title: '식수·참석 관리', short: '식수', icon: 'people', primary: true, sections: [
    { title: '신청 명단', items: ['점심·저녁별 참석, 불참, 미신청 이름 확인'] },
    { title: '실제 참석 결과', items: ['점심은 오후 3시, 저녁은 오후 9시부터 수정', '신청했지만 오지 않은 사람', '불참 신청했지만 온 사람 (예외 참석)', '미신청자의 실제 참석'] },
  ] },
  { path: '/chef/shopping', title: '장보기 목록', short: '장보기', icon: 'cart', primary: true, sections: [
    { title: '식재료 목록', items: ['추가, 수정, 삭제', '구매 완료 체크'] },
  ] },
  { path: '/chef/overtime', title: '시간 외·음식 공지', short: '시간 외', icon: 'clock', sections: [
    { title: '오늘 방문 예정자', items: ['이름과 예상 시간', '실제 식사 여부 확인'] },
    { title: '음식 공지', items: ['먹어도 되는 음식', '먹으면 안 되는 음식'] },
  ] },
  { path: '/chef/schedule', title: '휴무·부재 일정', short: '휴무', icon: 'calendar', sections: [
    { title: '구내식당 휴무', items: ['휴무일 지정과 해제', '휴무일에는 식사 신청 차단'] },
    { title: '요리사 부재', items: ['날짜 또는 시간대와 안내 작성', '사유는 선택 입력'] },
  ] },
  { path: '/chef/staff', title: '직원 관리', short: '직원', icon: 'people', sections: [
    { title: '가입 승인', items: ['승인 대기 신청 확인'] },
    { title: '직원 명단', items: ['명단 등록과 수정', '동명이인 구분 이름 등록', '계정 비활성화'] },
  ] },
  { path: '/chef/guestbook', title: '방명록 관리', short: '방명록', icon: 'note', sections: [
    { title: '방명록', items: ['전체 글 확인', '글 삭제 (작성은 하지 않음)'] },
  ] },
  { path: '/chef/records', title: '월간 기록', short: '기록', icon: 'sheet', sections: [
    { title: '전월 기록 확인', items: ['날짜별 식단, 식수, 장보기 기록', '다음 달 1~9일에 확인, 10일에 자동 삭제 (추후 구현)'] },
    { title: '엑셀 다운로드', items: ['월간 요약, 식단, 식수 상세, 장보기 (추후 구현)'] },
  ] },
  { path: '/chef/profile', title: '프로필 배경색', short: '프로필', icon: 'user', sections: [
    { title: '배경색 선택', items: ['준비된 색상 중에서 선택', '흰색 모자 모양은 고정'] },
  ] },
]
