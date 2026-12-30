import { useLayoutEffect, useRef, useState, type ChangeEvent } from 'react'
import css from './PhotoPicker.module.css'

const MAX_PHOTOS = 3
const TYPES = ['image/jpeg', 'image/png', 'image/webp']

/**
 * 사진 한 장을 가운데에 크게 보여주고 옆으로 넘겨 다음 사진을 넣는다. 사진을 누르면 바꾸기·삭제가 나온다.
 * 고른 사진은 이 브라우저 안에서만 보인다. 업로드와 다음 날 자동 삭제는 저장소 연동 단계에서 만든다.
 */
export function PhotoPicker({ photos, onChange }: { photos: string[]; onChange: (photos: string[]) => void }) {
  const track = useRef<HTMLUListElement>(null)
  const moveTo = useRef<number | null>(null)
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState<string | null>(null)

  const step = () => {
    const [first, second] = [...(track.current?.children ?? [])] as HTMLElement[]
    return first && second ? second.offsetLeft - first.offsetLeft : 0
  }
  const go = (i: number, behavior: ScrollBehavior = 'smooth') => track.current?.scrollTo({ left: i * step(), behavior })

  // 사진을 넣거나 지운 뒤에는 방금 다룬 자리를 가운데에 둔다.
  useLayoutEffect(() => {
    if (moveTo.current === null) return
    go(moveTo.current, 'instant')
    setIndex(moveTo.current)
    moveTo.current = null
  }, [photos])

  const change = (next: string[], at: number) => {
    moveTo.current = at
    setSelected(null)
    onChange(next)
  }
  const pick = (e: ChangeEvent<HTMLInputElement>, replaceAt?: number) => {
    const added = [...(e.target.files ?? [])].filter((f) => TYPES.includes(f.type))
      .slice(0, replaceAt === undefined ? MAX_PHOTOS - photos.length : 1).map((f) => URL.createObjectURL(f))
    e.target.value = '' // 같은 사진을 다시 고를 수 있게 비운다.
    if (added.length === 0) return
    if (replaceAt === undefined) change([...photos, ...added], photos.length + added.length - 1)
    else change(photos.map((p, i) => (i === replaceAt ? added[0] : p)), replaceAt)
  }
  const onScroll = () => {
    const next = step() ? Math.round((track.current?.scrollLeft ?? 0) / step()) : 0
    if (next === index) return
    setIndex(next)
    if (photos[next] !== selected) setSelected(null)
  }

  return (
    <section className={css.area} aria-label="음식 사진">
      <h3>음식 사진 <span className="small soft">{photos.length}/{MAX_PHOTOS}장 (선택)</span></h3>
      <ul ref={track} className={css.track} tabIndex={-1} onScroll={onScroll}>
        {photos.map((src, i) => {
          const open = selected === src && index === i
          return (
            <li key={src}>
              <button type="button" className={css.photo} aria-expanded={open} aria-label={`사진 ${i + 1} 바꾸기·삭제 선택`}
                onClick={() => { setSelected(open ? null : src); go(i) }}>
                <img src={src} alt="" />
              </button>
              {open && (
                <div className={css.menu}>
                  <label className="btn">바꾸기
                    <input type="file" accept={TYPES.join()} aria-label={`사진 ${i + 1} 바꾸기`} onChange={(e) => pick(e, i)} />
                  </label>
                  <button type="button" className={`btn ${css.remove}`} aria-label={`사진 ${i + 1} 삭제`}
                    onClick={() => { change(photos.filter((_, n) => n !== i), i); track.current?.focus({ preventScroll: true }) }}>삭제</button>
                </div>
              )}
            </li>
          )
        })}
        {/* 몇 장까지 넣을 수 있는지 보이도록 빈 칸도 모두 보여준다. 어느 칸에 넣어도 앞에서부터 채운다. */}
        {Array.from({ length: MAX_PHOTOS - photos.length }, (_, n) => photos.length + n + 1).map((slot) => (
          <li key={`empty-${slot}`}>
            <label className={css.add}>+ 사진 추가
              <input type="file" multiple accept={TYPES.join()} aria-label={`사진 ${slot} 추가`} onChange={(e) => pick(e)} />
            </label>
          </li>
        ))}
      </ul>
      <div className={css.nav}>
        <button type="button" disabled={index === 0} onClick={() => go(index - 1)} aria-label="이전 사진 칸">‹</button>
        <div className={css.dots} role="img" aria-label={`${MAX_PHOTOS}칸 중 ${index + 1}번째`}>
          {Array.from({ length: MAX_PHOTOS }, (_, i) => <span key={i} className={i === index ? css.on : ''} />)}
        </div>
        <button type="button" disabled={index >= MAX_PHOTOS - 1} onClick={() => go(index + 1)} aria-label="다음 사진 칸">›</button>
      </div>
      {photos.length > 0 && <p className={`small soft ${css.hint}`}>사진을 누르면 바꾸거나 삭제할 수 있습니다.</p>}
    </section>
  )
}
