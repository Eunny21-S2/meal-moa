import { useDemo } from '../../app/DemoContext'
import { Dialog } from '../../components/Dialog'
import { longDate } from '../../lib/date'
import { MEAL_LABEL, mealKey } from '../../lib/mealRules'
import type { MealType } from '../../types'
import css from './Chef.module.css'
import { PhotoPicker } from './PhotoPicker'

/** 사진만 따로 올린다. 식단보다 먼저 올릴 수도 있으며, 직원에게는 식단이 공개되어야 보인다. */
export function PhotosDialog({ date, meal, onClose }: { date: string; meal: MealType; onClose: () => void }) {
  const { menus, photoDrafts, setPhotoDraft, savePhotos } = useDemo()
  const menu = menus.find((m) => m.date === date && m.meal === meal)
  const saved = menu?.photos ?? []
  const published = menu?.status === 'published'
  const photos = photoDrafts[mealKey(date, meal)] ?? saved
  const changed = photos.join('\n') !== saved.join('\n')

  return (
    <Dialog title={`${MEAL_LABEL[meal]} 사진`} onClose={onClose}>
      <p className="small soft">{longDate(date)} · 최대 3장까지 넣을 수 있습니다.</p>
      <PhotoPicker photos={photos} onChange={(next) => setPhotoDraft(date, meal, next)} />
      <div className={css.actions}>
        <button type="button" className="btn primary" disabled={!changed} onClick={() => savePhotos(date, meal, photos)}>
          {!changed && saved.length > 0 ? '저장됨' : '저장'}
        </button>
      </div>
      <p className={`small soft ${css.result}`} role="status">
        {!published ? (!changed && saved.length > 0 ? '저장했습니다. 식단을 확정하면 직원 화면에 함께 보입니다.' : '저장해 두면 식단을 확정할 때 직원 화면에 함께 보입니다.')
          : changed ? '저장해야 직원 화면에 반영됩니다.'
          : saved.length > 0 ? '직원 화면에 사진이 보이고 있습니다.' : '사진을 넣고 저장하면 직원 화면에 보입니다.'}
      </p>
    </Dialog>
  )
}
