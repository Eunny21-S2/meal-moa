import { useRef, useState } from 'react'
import css from './PhotoCarousel.module.css'

export function PhotoCarousel({ photos, label }: { photos: string[]; label: string }) {
  const track = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)
  const count = photos.length
  if (count === 0) return null
  const go = (i: number) => track.current?.scrollTo({ left: i * track.current.clientWidth, behavior: 'smooth' })
  return (
    <div className={css.wrap} role="group" aria-label={`${label} 사진`}>
      <div ref={track} className={css.track} tabIndex={count > 1 ? 0 : -1}
        onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
        {photos.map((src, i) => <img key={src} className={css.slide} src={src} alt={`${label} 사진 ${i + 1}`} />)}
      </div>
      {count > 1 && (
        <>
          <button type="button" className={css.prev} disabled={index === 0} onClick={() => go(index - 1)} aria-label="이전 사진">‹</button>
          <button type="button" className={css.next} disabled={index === count - 1} onClick={() => go(index + 1)} aria-label="다음 사진">›</button>
          <div className={css.dots} role="img" aria-label={`${count}장 중 ${index + 1}번째`}>
            {photos.map((src, i) => <span key={src} className={i === index ? css.on : ''} />)}
          </div>
        </>
      )}
    </div>
  )
}
