import { useEffect, useId, useRef, type ReactNode } from 'react'
import css from './Dialog.module.css'

/**
 * 공통 팝업. 닫기 버튼, Esc, 바깥 영역을 누르면 닫힌다.
 * mustConfirm이면 닫기 버튼이 없고 바깥을 눌러도 닫히지 않으므로, 내용에 확인 버튼을 꼭 넣는다. (Esc는 키보드 사용자를 위해 유지)
 */
export function Dialog({ title, onClose, mustConfirm = false, children }: {
  title: string
  onClose: () => void
  mustConfirm?: boolean
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])
  return (
    <dialog ref={ref} className={css.dialog} aria-labelledby={titleId}
      onCancel={(e) => {
        // 파일 선택 창을 취소해도 cancel 이벤트가 올라오므로 팝업 자신의 것만 처리한다.
        if (e.target !== e.currentTarget) return
        e.preventDefault()
        onClose()
      }}
      onPointerDown={(e) => { if (!mustConfirm && e.target === e.currentTarget) onClose() }}>
      <div className={`stack ${css.body}`}>
        <div className="row between">
          <h2 id={titleId}>{title}</h2>
          {!mustConfirm && <button type="button" className="btn" onClick={onClose}>닫기</button>}
        </div>
        {children}
      </div>
    </dialog>
  )
}
