import { useEffect, useState } from 'react'
import api from '../api/axios'
import TaskCard from './TaskCard'
import './TaskList.css'

function TaskList({ reloadKey = 0, onEdit }) {
  const [tasks, setTasks] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false

    async function loadTasks() {
      try {
        const response = await api.get('/api/tasks/')
        if (!cancelled) {
          setTasks(response.data)
          setError(null)
        }
      } catch {
        if (!cancelled) {
          setError('Не удалось загрузить задачи. Проверьте, что сервер запущен.')
        }
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    loadTasks()
    return () => {
      cancelled = true
    }
  }, [reloadKey])

  async function handleToggle(task) {
    try {
      const response = await api.put(`/api/tasks/${task.id}`, {
        status: !task.status,
      })
      setTasks((prev) =>
        prev.map((t) => (t.id === task.id ? response.data : t))
      )
    } catch {
      setError('Не удалось обновить задачу.')
    }
  }

  if (isLoading) {
    return <div className="task-spinner" role="status" aria-label="Загрузка" />
  }

  if (error) {
    return <p className="task-error">{error}</p>
  }

  if (tasks.length === 0) {
    return <p className="task-empty">У вас пока нет задач. Создайте первую!</p>
  }

  return (
    <div>
      <div className="task-head" aria-hidden="true">
        <span>Задача / статус</span>
        <span>Дедлайн</span>
        <span>Категория</span>
        <span />
      </div>
      <ul className="task-list">
        {tasks.map((task) => (
          <TaskCard key={task.id} task={task} onToggle={handleToggle} onEdit={onEdit} />
        ))}
      </ul>
    </div>
  )
}

export default TaskList