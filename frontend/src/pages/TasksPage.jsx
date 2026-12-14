import TaskList from '../components/TaskList'
import '../components/TaskList.css'

function TasksPage() {
  return (
    <main className="tasks-page">
      <div className="tasks-page__top">
        <div>
          <h1 className="tasks-page__title">Мои задачи</h1>
          <p className="tasks-page__subtitle">
            Личное пространство для ваших планов
          </p>
        </div>
        <button type="button" className="tasks-page__create">
          + Создать задачу
        </button>
      </div>
      <TaskList />
    </main>
  )
}

export default TasksPage