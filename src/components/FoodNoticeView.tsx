import type { FoodNotice } from '../types'

/** 시간 외 음식 공지 내용. 메인 화면 팝업과 시간 외 화면에서 함께 쓴다. */
export function FoodNoticeView({ notice }: { notice: FoodNotice }) {
  const groups = [
    { label: '먹어도 돼요', tag: 'ok', items: notice.ok },
    { label: '먹으면 안 돼요', tag: 'no', items: notice.no },
  ].filter((g) => g.items.length > 0)
  return (
    <>
      {groups.map((g) => (
        <div key={g.tag}>
          <span className={`tag ${g.tag}`}>{g.label}</span>
          <ul className="bullets">{g.items.map((t) => <li key={t}>{t}</li>)}</ul>
        </div>
      ))}
      <p className="small soft">오늘 {notice.at} 등록</p>
    </>
  )
}
