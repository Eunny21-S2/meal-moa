import { useEffect, useLayoutEffect, useRef, type KeyboardEvent } from 'react'
import css from './WheelPicker.module.css'

const ROW = 48

/** 위아래로 밀거나, 휠·방향키·클릭으로 값을 고르는 선택기 */
export function WheelPicker({ label, unit, options, value, onChange }: {
  label: string
  unit: string
  options: string[]
  value: string
  onChange: (value: string) => void
}) {
  const box = useRef<HTMLDivElement>(null)
  const timer = useRef<number | undefined>(undefined)
  const index = Math.max(0, options.indexOf(value))
  const optionKey = options.join()

  useLayoutEffect(() => {
    const el = box.current
    if (el && Math.round(el.scrollTop / ROW) !== index) el.scrollTop = index * ROW
  }, [index, optionKey])
  useEffect(() => () => clearTimeout(timer.current), [])

  const pick = (i: number) => {
    const next = options[Math.min(options.length - 1, Math.max(0, i))]
    if (next !== value) onChange(next)
  }
  const onScroll = () => {
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      if (box.current) pick(Math.round(box.current.scrollTop / ROW))
    }, 90)
  }
  const onKeyDown = (e: KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key]
    if (!step) return
    e.preventDefault()
    pick(index + step)
  }

  return (
    <div className={css.wrap}>
      <div ref={box} className={css.box} onScroll={onScroll} onKeyDown={onKeyDown} tabIndex={0}
        role="spinbutton" aria-label={label} aria-valuenow={Number(value)} aria-valuetext={`${value}${unit}`}
        aria-valuemin={Number(options[0])} aria-valuemax={Number(options[options.length - 1])}>
        {options.map((o, i) => (
          <div key={o} className={`${css.item} ${i === index ? css.on : ''}`} onClick={() => pick(i)}>{o}</div>
        ))}
      </div>
      <span className={css.unit}>{unit}</span>
    </div>
  )
}
