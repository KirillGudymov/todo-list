import { useState } from 'react'
import TaskList from '../components/TaskList'
import TaskForm from '../components/TaskForm'
import '../components/TaskList.css'

function TasksPage() {
  const [formOpen, setFormOpen] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)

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
    setReloadKey((k) => k + 1)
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

      <TaskList reloadKey={reloadKey} onEdit={openEdit} />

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