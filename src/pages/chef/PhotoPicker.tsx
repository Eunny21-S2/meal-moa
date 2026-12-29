import type { ChangeEvent } from 'react'
import css from './Chef.module.css'

const MAX_PHOTOS = 3
const TYPES = ['image/jpeg', 'image/png', 'image/webp']

/** 고른 사진은 이 브라우저 안에서만 보인다. 업로드와 다음 날 자동 삭제는 저장소 연동 단계에서 만든다. */
export function PhotoPicker({ photos, onChange }: { photos: string[]; onChange: (photos: string[]) => void }) {
  const pick = (e: ChangeEvent<HTMLInputElement>, replaceAt?: number) => {
    const added = [...(e.target.files ?? [])].filter((f) => TYPES.includes(f.type))
      .slice(0, replaceAt === undefined ? MAX_PHOTOS - photos.length : 1).map((f) => URL.createObjectURL(f))
    e.target.value = '' // 같은 사진을 다시 고를 수 있게 비운다.
    if (added.length === 0) return
    onChange(replaceAt === undefined ? [...photos, ...added] : photos.map((p, i) => (i === replaceAt ? added[0] : p)))
  }
  return (
    <section className={css.photoArea} aria-label="음식 사진">
      <h3>음식 사진 <span className="small soft">{photos.length}/{MAX_PHOTOS}장 (선택)</span></h3>
      <ul className={css.photos}>
        {photos.map((src, i) => (
          <li key={src}>
            <img src={src} alt={`사진 ${i + 1} 미리보기`} />
            <label className={css.photoButton}>바꾸기
              <input type="file" accept={TYPES.join()} aria-label={`사진 ${i + 1} 바꾸기`} onChange={(e) => pick(e, i)} />
            </label>
            <button type="button" className={css.photoButton} aria-label={`사진 ${i + 1} 삭제`}
              onClick={() => onChange(photos.filter((_, n) => n !== i))}>삭제</button>
          </li>
        ))}
        {photos.length < MAX_PHOTOS && (
          <li>
            <label className={css.photoAdd}>+ 사진 추가
              <input type="file" multiple accept={TYPES.join()} aria-label="사진 추가" onChange={(e) => pick(e)} />
            </label>
          </li>
        )}
      </ul>
    </section>
  )
}
