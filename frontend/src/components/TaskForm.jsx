import { useEffect, useState } from 'react'
import api from '../api/axios'
import './TaskForm.css'

function toDateInput(value) {
  return value ? value.slice(0, 10) : ''
}

function TaskForm({ task, onClose, onSaved }) {
  const isEdit = Boolean(task)
  const [title, setTitle] = useState(task?.title ?? '')
  const [description, setDescription] = useState(task?.description ?? '')
  const [categoryId, setCategoryId] = useState(task?.category_id ?? '')
  const [dueDate, setDueDate] = useState(toDateInput(task?.due_date))
  const [categories, setCategories] = useState([])
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    api
      .get('/api/categories/')
      .then((res) => {
        if (!cancelled) setCategories(res.data)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const canSave = title.trim().length > 0 && !isSaving

  async function handleSubmit(e) {
    e.preventDefault()
    if (!canSave) return
    setIsSaving(true)
    setError(null)

    const payload = {
      title: title.trim(),
      description: description.trim() || null,
      category_id: categoryId ? Number(categoryId) : null,
      due_date: dueDate ? `${dueDate}T00:00:00` : null,
    }

    try {
      if (isEdit) {
        await api.put(`/api/tasks/${task.id}`, payload)
      } else {
        await api.post('/api/tasks/', payload)
      }
      onSaved()
    } catch {
      setError('Не удалось сохранить задачу. Попробуйте ещё раз.')
      setIsSaving(false)
    }
  }

  return (
    <div className="task-modal__overlay" onClick={onClose}>
      <form
        className="task-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-modal-title"
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
      >
        <h2 id="task-modal-title" className="task-modal__title">
          {isEdit ? 'Редактировать задачу' : 'Новая задача'}
        </h2>

        <label className="task-modal__field">
          <span>Название <b className="task-modal__req">*</b></span>
          <input
            type="text"
            value={title}
            maxLength={200}
            autoFocus
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Например, купить продукты"
          />
        </label>

        <label className="task-modal__field">
          <span>Описание</span>
          <textarea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Необязательно"
          />
        </label>

        <div className="task-modal__row">
          <label className="task-modal__field">
            <span>Категория</span>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
            >
              <option value="">Без категории</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>

          <label className="task-modal__field">
            <span>Дедлайн</span>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </label>
        </div>

        {error && <p className="task-modal__error">{error}</p>}

        <div className="task-modal__actions">
          <button type="button" className="task-modal__cancel" onClick={onClose}>
            Отмена
          </button>
          <button type="submit" className="task-modal__save" disabled={!canSave}>
            {isSaving ? 'Сохранение…' : 'Сохранить'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default TaskForm