import { useEffect, useState } from 'react'
import api from '../api/axios'
import TaskCard from './TaskCard'
import ConfirmModal from './ConfirmModal'
import './TaskList.css'


function TaskList() {
  const [tasks, setTasks] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState(null)
  const [actionError, setActionError] = useState(null)
  const [pendingIds, setPendingIds] = useState([])
  const [taskToDelete, setTaskToDelete] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState(null)


  useEffect(() => {
    let cancelled = false


    async function loadTasks() {
      try {
        const response = await api.get('/api/tasks/')
        if (!cancelled) setTasks(response.data)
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
  }, [])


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
    return <p className="task-error">{loadError}</p>
  }


  if (tasks.length === 0) {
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
            isPending={pendingIds.includes(task.id)}
            onToggle={handleToggle}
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