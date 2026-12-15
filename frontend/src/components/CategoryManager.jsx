import { useState } from 'react'
import api from '../api/axios'
import ConfirmModal from './ConfirmModal'
import './CategoryManager.css'


// TODO: включить, когда бэкенд добавит DELETE /api/categories/{id}
const DELETE_SUPPORTED = false


function CategoryManager({ categories, loadError, onCreated, onDeleted }) {
  const [name, setName] = useState('')
  const [isCreating, setIsCreating] = useState(false)
  const [createError, setCreateError] = useState(null)
  const [categoryToDelete, setCategoryToDelete] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState(null)


  async function handleSubmit(event) {
    event.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return
    if (categories.some((c) => c.name.toLowerCase() === trimmed.toLowerCase())) {
      setCreateError('Категория с таким названием уже есть.')
      return
    }
    setIsCreating(true)
    setCreateError(null)
    try {
      const response = await api.post('/api/categories/', { name: trimmed })
      onCreated(response.data)
      setName('')
    } catch (err) {
      setCreateError(
        err.response?.status === 409
          ? 'Категория с таким названием уже есть.'
          : 'Не удалось создать категорию. Попробуйте ещё раз.'
      )
    } finally {
      setIsCreating(false)
    }
  }


  function handleDeleteRequest(category) {
    setDeleteError(null)
    setCategoryToDelete(category)
  }


  function handleDeleteCancel() {
    if (isDeleting) return
    setCategoryToDelete(null)
    setDeleteError(null)
  }


  async function handleDeleteConfirm() {
    if (!categoryToDelete) return
    setIsDeleting(true)
    setDeleteError(null)
    try {
      await api.delete(`/api/categories/${categoryToDelete.id}`)
      onDeleted(categoryToDelete.id)
      setCategoryToDelete(null)
    } catch {
      setDeleteError('Не удалось удалить категорию. Попробуйте ещё раз.')
    } finally {
      setIsDeleting(false)
    }
  }


  return (
    <section className="category-manager" aria-label="Категории">
      <h2 className="category-manager__title">Категории</h2>


      <form className="category-manager__form" onSubmit={handleSubmit}>
        <input
          type="text"
          className="category-manager__input"
          value={name}
          maxLength={50}
          placeholder="Название новой категории"
          onChange={(e) => {
            setName(e.target.value)
            setCreateError(null)
          }}
        />
        <button
          type="submit"
          className="category-manager__add"
          disabled={isCreating || !name.trim()}
        >
          {isCreating ? 'Добавление…' : 'Добавить'}
        </button>
      </form>


      {createError && (
        <p className="category-manager__error" role="alert">{createError}</p>
      )}
      {loadError && (
        <p className="category-manager__error" role="alert">{loadError}</p>
      )}


      {categories.length > 0 && (
        <>
          <ul className="category-manager__list">
            {categories.map((c) => (
              <li key={c.id} className="category-manager__item">
                <span>{c.name}</span>
                <button
                  type="button"
                  className="category-manager__remove"
                  aria-label={`Удалить категорию ${c.name}`}
                  title={
                    DELETE_SUPPORTED
                      ? 'Удалить категорию'
                      : 'Удаление категорий появится позже'
                  }
                  disabled={!DELETE_SUPPORTED}
                  onClick={() => handleDeleteRequest(c)}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
          {!DELETE_SUPPORTED && (
            <p className="category-manager__hint">
              Удаление категорий пока недоступно: ждём поддержки на сервере.
            </p>
          )}
        </>
      )}


      {categoryToDelete && (
        <ConfirmModal
          title="Удалить категорию?"
          message={`Категория «${categoryToDelete.name}» будет удалена. Задачи останутся в списке без категории.`}
          confirmLabel="Удалить"
          cancelLabel="Отмена"
          isLoading={isDeleting}
          error={deleteError}
          onConfirm={handleDeleteConfirm}
          onCancel={handleDeleteCancel}
        />
      )}
    </section>
  )
}


export default CategoryManager