import './TaskList.css'


function formatDate(value) {
  if (!value) return '—'
  return new Date(value).toLocaleDateString('ru-RU')
}


function TaskCard({
  task,
  categoryName,
  isPending = false,
  onToggle,
  onEdit,
  onDelete,
}) {
  return (
    <li className={`task-card ${task.status ? 'task-card--done' : ''}`}>
      <div className="task-card__main">
        <input
          type="checkbox"
          className="task-card__check"
          checked={task.status}
          disabled={isPending}
          onChange={() => onToggle(task)}
          aria-label={
            task.status ? 'Отметить невыполненной' : 'Отметить выполненной'
          }
        />
        <div className="task-card__body">
          <h3 className="task-card__title">{task.title}</h3>
          {task.description && (
            <p className="task-card__desc">{task.description}</p>
          )}
          <span className="task-card__status">
            {task.status ? 'Выполнено' : 'Не выполнено'}
          </span>
        </div>
      </div>


      <div className="task-card__due">{formatDate(task.due_date)}</div>


      <div className="task-card__category">
        {task.category_id ? (
          <span className="task-card__badge">
            {categoryName ?? `Категория №${task.category_id}`}
          </span>
        ) : (
          '—'
        )}
      </div>


      <div className="task-card__actions">
        <button
          type="button"
          className="task-card__link"
          onClick={() => onEdit(task)}
        >
          Изменить
        </button>
        <button
          type="button"
          className="task-card__link task-card__link--danger"
          onClick={() => onDelete(task)}
        >
          Удалить
        </button>
      </div>
    </li>
  )
}
export default TaskCard