import { useEffect, useId, useRef, type ReactNode } from 'react'
import css from './Dialog.module.css'

/** 공통 팝업. 닫기 버튼, Esc, 바깥 영역을 누르면 닫힌다. */
export function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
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
      onPointerDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className={`stack ${css.body}`}>
        <div className="row between">
          <h2 id={titleId}>{title}</h2>
          <button type="button" className="btn" onClick={onClose}>닫기</button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
