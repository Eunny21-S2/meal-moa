import type { ReactNode } from 'react'
import type { MealRequest } from '../types'

const ICONS = {
  home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z',
  meal: 'M7 3v7a2 2 0 0 1-4 0V3M5 12v9M17 3c-2 2-3 5-3 8h5V3zM19 11v10',
  clock: 'M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z',
  note: 'M5 4h14v10l-5 6H5zM14 20v-6h5',
  user: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21c0-4 4-6 8-6s8 2 8 6',
  people: 'M9 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM3 20c0-3 3-5 6-5s6 2 6 5M16 6a3 3 0 0 1 0 5M18 15c2 1 3 3 3 5',
  cart: 'M3 4h3l2 11h10l2-8H7M9 20h.01M17 20h.01',
  calendar: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
  more: 'M5 7h14M5 12h14M5 17h14',
  bell: 'M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21h4',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  eyeOff: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM4 3l16 18',
  camera: 'M4 8h4l2-3h4l2 3h4v11H4zM12 10a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  sheet: 'M6 3h9l4 4v14H6zM9 12h7M9 16h7',
}
export type IconName = keyof typeof ICONS

export function Icon({ name }: { name: IconName }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  )
}

export function Segments<T extends string>({ label, options, value, onChange }: {
  label: string
  options: { value: T; label: ReactNode }[]
  value: T
  onChange: (value: T) => void
}) {
  const move = (step: number) => {
    const i = options.findIndex((o) => o.value === value)
    onChange(options[(i + step + options.length) % options.length].value)
  }
  return (
    <div className="segments" role="tablist" aria-label={label}
      onKeyDown={(e) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
        move(e.key === 'ArrowRight' ? 1 : -1)
        const tabs = e.currentTarget.querySelectorAll('button')
        requestAnimationFrame(() => [...tabs].find((t) => t.ariaSelected === 'true')?.focus())
      }}>
      {options.map((o) => (
        <button key={o.value} type="button" role="tab" aria-selected={o.value === value}
          tabIndex={o.value === value ? 0 : -1} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function RequestTag({ value }: { value?: MealRequest }) {
  if (value === 'attend') return <span className="tag ok">참석</span>
  if (value === 'absent') return <span className="tag no">불참</span>
  return <span className="tag">미신청</span>
}
