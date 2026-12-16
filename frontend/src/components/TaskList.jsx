import { useEffect, useState } from 'react'
import api from '../api/axios'
import TaskCard from './TaskCard'
import ConfirmModal from './ConfirmModal'
import './TaskList.css'


const NO_FILTERS = { categoryIds: [], status: 'all', sort: 'due_date:asc' }


function buildParams(filters) {
  const params = new URLSearchParams()
  filters.categoryIds.forEach((id) => params.append('category_id', id))
  if (filters.status === 'done') params.append('status', 'true')
  if (filters.status === 'todo') params.append('status', 'false')
  const [sortBy, order] = filters.sort.split(':')
  params.append('sort_by', sortBy)
  params.append('order', order)
  return params
}


function TaskList({
  filters = NO_FILTERS,
  categories = [],
  reloadKey = 0,
  hasActiveFilters = false,
  onResetFilters,
  onEdit,
}) {
  const [tasks, setTasks] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState(null)
  const [retryTick, setRetryTick] = useState(0)
  const [actionError, setActionError] = useState(null)
  const [pendingIds, setPendingIds] = useState([])
  const [taskToDelete, setTaskToDelete] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState(null)


  useEffect(() => {
    let cancelled = false


    async function loadTasks() {
      try {
        const response = await api.get('/api/tasks/', {
          params: buildParams(filters),
        })
        if (!cancelled) {
          setTasks(response.data)
          setLoadError(null)
        }
      } catch {
        if (!cancelled) {
          setLoadError('Не удалось загрузить задачи. Проверьте, что сервер запущен.')
        }
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }


    loadTasks()
    return () => {
      cancelled = true
    }
  }, [filters, reloadKey, retryTick])


  const categoryNames = Object.fromEntries(categories.map((c) => [c.id, c.name]))


  async function handleToggle(task) {
    if (pendingIds.includes(task.id)) return
    const nextStatus = !task.status


    setActionError(null)
    setPendingIds((prev) => [...prev, task.id])
    setTasks((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, status: nextStatus } : t))
    )


    try {
      const response = await api.put(`/api/tasks/${task.id}`, {
        status: nextStatus,
      })
      setTasks((prev) =>
        prev.map((t) => (t.id === task.id ? response.data : t))
      )
    } catch {
      setTasks((prev) =>
        prev.map((t) => (t.id === task.id ? { ...t, status: task.status } : t))
      )
      setActionError('Не удалось изменить статус задачи. Попробуйте ещё раз.')
    } finally {
      setPendingIds((prev) => prev.filter((id) => id !== task.id))
    }
  }


  function handleDeleteRequest(task) {
    setDeleteError(null)
    setTaskToDelete(task)
  }


  function handleDeleteCancel() {
    if (isDeleting) return
    setTaskToDelete(null)
    setDeleteError(null)
  }


  async function handleDeleteConfirm() {
    if (!taskToDelete) return
    setIsDeleting(true)
    setDeleteError(null)
    try {
      await api.delete(`/api/tasks/${taskToDelete.id}`)
      setTasks((prev) => prev.filter((t) => t.id !== taskToDelete.id))
      setTaskToDelete(null)
    } catch {
      setDeleteError('Не удалось удалить задачу. Попробуйте ещё раз.')
    } finally {
      setIsDeleting(false)
    }
  }


  if (isLoading) {
    return <div className="task-spinner" role="status" aria-label="Загрузка" />
  }


  if (loadError) {
    return (
      <div className="task-empty">
        <p className="task-error">{loadError}</p>
        <button
          type="button"
          className="task-filter__reset"
          onClick={() => setRetryTick((prev) => prev + 1)}
        >
          Повторить
        </button>
      </div>
    )
  }


  if (tasks.length === 0) {
    if (hasActiveFilters) {
      return (
        <div className="task-empty">
          <p>По выбранным фильтрам задач не найдено.</p>
          <button
            type="button"
            className="task-filter__reset"
            onClick={onResetFilters}
          >
            Сбросить фильтры
          </button>
        </div>
      )
    }
    return <p className="task-empty">У вас пока нет задач. Создайте первую!</p>
  }


  return (
    <div>
      {actionError && (
        <p className="task-error task-error--banner" role="alert">
          {actionError}
        </p>
      )}
      <div className="task-head" aria-hidden="true">
        <span>Задача / статус</span>
        <span>Дедлайн</span>
        <span>Категория</span>
        <span />
      </div>
      <ul className="task-list">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            categoryName={categoryNames[task.category_id]}
            isPending={pendingIds.includes(task.id)}
            onToggle={handleToggle}
            onEdit={onEdit}
            onDelete={handleDeleteRequest}
          />
        ))}
      </ul>
      {taskToDelete && (
        <ConfirmModal
          title="Удалить задачу?"
          message={`Задача «${taskToDelete.title}» будет удалена без возможности восстановления.`}
          confirmLabel="Удалить"
          cancelLabel="Отмена"
          isLoading={isDeleting}
          error={deleteError}
          onConfirm={handleDeleteConfirm}
          onCancel={handleDeleteCancel}
        />
      )}
    </div>
  )
}



export default TaskList