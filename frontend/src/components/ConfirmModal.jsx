import { useEffect } from 'react'
import './ConfirmModal.css'


function ConfirmModal({
  title,
  message,
  confirmLabel,
  cancelLabel,
  isLoading = false,
  error = null,
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') onCancel()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onCancel])


  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="modal-title" className="modal__title">{title}</h2>
        <p className="modal__text">{message}</p>
        {error && (
          <p className="modal__error" role="alert">{error}</p>
        )}
        <div className="modal__actions">
          <button
            type="button"
            className="modal__btn modal__btn--cancel"
            onClick={onCancel}
            disabled={isLoading}
            autoFocus
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            className="modal__btn modal__btn--danger"
            onClick={onConfirm}
            disabled={isLoading}
          >
            {isLoading ? 'Удаление…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}


export default ConfirmModal