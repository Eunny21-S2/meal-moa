import type { ReactNode } from 'react'

/** 서비스가 제공하는 기본 프로필. 직접 업로드는 지원하지 않는다. */
export const PROFILES: { id: string; name: string; bg: string; art: ReactNode }[] = [
  { id: 'rice', name: '밥', bg: '#cfe3f2', art: <><ellipse cx="20" cy="18" rx="10" ry="7" fill="#fff" /><path d="M8 19h24c0 7-5 11-12 11S8 26 8 19z" fill="#3b6d92" /></> },
  { id: 'egg', name: '달걀', bg: '#f6d9c4', art: <><path d="M20 8c8 0 13 6 12 13s-6 11-13 10S7 26 8 19 13 8 20 8z" fill="#fff" /><circle cx="20" cy="20" r="5.5" fill="#f2b01e" /></> },
  { id: 'carrot', name: '당근', bg: '#d6ead0', art: <><path d="M13 15c4-4 10-4 14 0l-7 18z" fill="#e8772e" /><path d="M20 14l-5-7M20 14V6M20 14l5-7" stroke="#3d7d3a" strokeWidth="3" strokeLinecap="round" /></> },
  { id: 'fish', name: '생선', bg: '#fbe7b0', art: <><path d="M7 20c5-8 14-8 19 0-5 8-14 8-19 0zM25 20l8-6v12z" fill="#4a7f9c" /><circle cx="13" cy="18.500" r="1.500" fill="#fff" /></> },
  { id: 'tomato', name: '토마토', bg: '#e2ddf4', art: <><circle cx="20" cy="22" r="10" fill="#d8432b" /><path d="M20 14l-6-2M20 14l6-2M20 14V8" stroke="#3d7d3a" strokeWidth="3" strokeLinecap="round" /></> },
  { id: 'mushroom', name: '버섯', bg: '#d3ebe6', art: <><path d="M16 20h8l1 11h-10z" fill="#f7ead6" /><path d="M7 21c0-8 6-12 13-12s13 4 13 12z" fill="#a2603b" /></> },
]

export function Avatar({ id, size = 32 }: { id: string; size?: number }) {
  const profile = PROFILES.find((p) => p.id === id) ?? PROFILES[0]
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" style={{ flex: 'none' }}>
      <circle cx="20" cy="20" r="20" fill={profile.bg} />
      {profile.art}
    </svg>
  )
}

/** 모자 실루엣은 흰색 고정, 배경색만 바꿀 수 있다. */
export function ChefAvatar({ color, size = 32 }: { color: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" style={{ flex: 'none' }}>
      <circle cx="20" cy="20" r="20" fill={color} />
      <path d="M13 22a6 6 0 0 1 1-11.500 7 7 0 0 1 12 0A6 6 0 0 1 27 22v4H13zM13 27.500h14V31H13z" fill="#fff" />
    </svg>
  )
}
