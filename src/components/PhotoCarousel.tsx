import { useRef, useState } from 'react'
import css from './PhotoCarousel.module.css'

/** 사진 넘기기 동작 확인용. 실제 사진 대신 빈 자리를 보여 준다. */
export function PhotoCarousel({ count, label }: { count: number; label: string }) {
  const track = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)
  if (count === 0) return null
  const go = (i: number) => track.current?.scrollTo({ left: i * track.current.clientWidth, behavior: 'smooth' })
  return (
    <div className={css.wrap} role="group" aria-label={`${label} 사진`}>
      <div ref={track} className={css.track} tabIndex={count > 1 ? 0 : -1}
        onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
        {Array.from({ length: count }, (_, i) => (
          <div key={i} className={css.slide}><b>{label} 사진 {i + 1}</b><span>실제 사진은 추후 연동</span></div>
        ))}
      </div>
      {count > 1 && (
        <>
          <button type="button" className={css.prev} disabled={index === 0} onClick={() => go(index - 1)} aria-label="이전 사진">‹</button>
          <button type="button" className={css.next} disabled={index === count - 1} onClick={() => go(index + 1)} aria-label="다음 사진">›</button>
          <div className={css.dots} role="img" aria-label={`${count}장 중 ${index + 1}번째`}>
            {Array.from({ length: count }, (_, i) => <span key={i} className={i === index ? css.on : ''} />)}
          </div>
        </>
      )}
    </div>
  )
}
