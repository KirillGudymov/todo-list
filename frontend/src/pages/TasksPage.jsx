import { useEffect, useState } from 'react'
import api from '../api/axios'
import CategoryManager from '../components/CategoryManager'
import TaskFilter from '../components/TaskFilter'
import TaskForm from '../components/TaskForm'
import TaskList from '../components/TaskList'
import '../components/TaskList.css'


const DEFAULT_FILTERS = {
  categoryIds: [],
  status: 'all',
  sort: 'due_date:asc',
}


function TasksPage() {
  const [categories, setCategories] = useState([])
  const [categoriesError, setCategoriesError] = useState(null)
  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [reloadKey, setReloadKey] = useState(0)
  const [showCategories, setShowCategories] = useState(false)
  const [formOpen, setFormOpen] = useState(false)
  const [editingTask, setEditingTask] = useState(null)


  useEffect(() => {
    let cancelled = false


    async function loadCategories() {
      try {
        const response = await api.get('/api/categories/')
        if (!cancelled) {
          setCategories(response.data)
          setCategoriesError(null)
        }
      } catch {
        if (!cancelled) setCategoriesError('Не удалось загрузить категории.')
      }
    }


    loadCategories()
    return () => {
      cancelled = true
    }
  }, [])


  const hasActiveFilters =
    filters.categoryIds.length > 0 || filters.status !== 'all'


  function openCreate() {
    setEditingTask(null)
    setFormOpen(true)
  }


  function openEdit(task) {
    setEditingTask(task)
    setFormOpen(true)
  }


  function closeForm() {
    setFormOpen(false)
    setEditingTask(null)
  }


  function handleSaved() {
    closeForm()
    setReloadKey((prev) => prev + 1)
  }


  function handleCategoryCreated(category) {
    setCategories((prev) => [...prev, category])
  }


  function handleCategoryDeleted(categoryId) {
    setCategories((prev) => prev.filter((c) => c.id !== categoryId))
    setFilters((prev) => ({
      ...prev,
      categoryIds: prev.categoryIds.filter((id) => id !== categoryId),
    }))
    setReloadKey((prev) => prev + 1)
  }


  function handleResetFilters() {
    setFilters(DEFAULT_FILTERS)
  }


  return (
    <main className="tasks-page">
      <div className="tasks-page__top">
        <div>
          <h1 className="tasks-page__title">Мои задачи</h1>
          <p className="tasks-page__subtitle">
            Личное пространство для ваших планов
          </p>
        </div>
        <button
          type="button"
          className="tasks-page__create"
          onClick={openCreate}
        >
          + Создать задачу
        </button>
      </div>


      <TaskFilter
        categories={categories}
        filters={filters}
        onChange={setFilters}
        onReset={handleResetFilters}
      />
      <TaskList
        filters={filters}
        categories={categories}
        reloadKey={reloadKey}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={handleResetFilters}
        onEdit={openEdit}
      />


      <button
        type="button"
        className="tasks-page__manage"
        aria-expanded={showCategories}
        onClick={() => setShowCategories((prev) => !prev)}
      >
        Управление категориями
      </button>
      {showCategories && (
        <CategoryManager
          categories={categories}
          loadError={categoriesError}
          onCreated={handleCategoryCreated}
          onDeleted={handleCategoryDeleted}
        />
      )}


      {formOpen && (
        <TaskForm
          task={editingTask}
          onClose={closeForm}
          onSaved={handleSaved}
        />
      )}
    </main>
  )
}


export default TasksPage