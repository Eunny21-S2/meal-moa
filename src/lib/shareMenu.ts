import type { Menu } from '../types'
import { longDate } from './date'
import { MEAL_LABEL } from './mealRules'

export const menuText = (menu: Menu) =>
  [`[구내식당] ${longDate(menu.date)} ${MEAL_LABEL[menu.meal]} 식단`, ...menu.items.map((item) => `- ${item}`)].join('\n')

/**
 * 휴대폰에서는 공유 창을 열어 메신저를 고르게 하고, PC에서는 붙여넣을 수 있게 복사한다.
 * 두 기능 모두 https 또는 localhost 주소에서만 동작한다.
 */
export async function shareMenu(menu: Menu): Promise<'shared' | 'cancelled' | 'copied' | 'failed'> {
  const text = menuText(menu)
  if ('share' in navigator && matchMedia('(pointer: coarse)').matches) {
    try {
      await navigator.share({ text })
      return 'shared'
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return 'cancelled'
    }
  }
  try {
    await navigator.clipboard.writeText(text)
    return 'copied'
  } catch {
    return 'failed'
  }
}
