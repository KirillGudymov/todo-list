import './TaskFilter.css'


function TaskFilter({ categories, filters, onChange, onReset }) {
  function toggleCategory(id) {
    const ids = filters.categoryIds.includes(id)
      ? filters.categoryIds.filter((x) => x !== id)
      : [...filters.categoryIds, id]
    onChange({ ...filters, categoryIds: ids })
  }


  return (
    <section className="task-filter" aria-label="Фильтры задач">
      <div className="task-filter__group task-filter__group--wide">
        <span className="task-filter__label">
          Категории (можно выбрать несколько)
        </span>
        {categories.length === 0 ? (
          <span className="task-filter__hint">Категорий пока нет</span>
        ) : (
          <div className="task-filter__checks">
            {categories.map((c) => (
              <label key={c.id} className="task-filter__check">
                <input
                  type="checkbox"
                  checked={filters.categoryIds.includes(c.id)}
                  onChange={() => toggleCategory(c.id)}
                />
                {c.name}
              </label>
            ))}
          </div>
        )}
      </div>


      <div className="task-filter__group">
        <label className="task-filter__label" htmlFor="filter-status">
          Статус
        </label>
        <select
          id="filter-status"
          className="task-filter__select"
          value={filters.status}
          onChange={(e) => onChange({ ...filters, status: e.target.value })}
        >
          <option value="all">Все задачи</option>
          <option value="todo">Невыполненные</option>
          <option value="done">Выполненные</option>
        </select>
      </div>


      <div className="task-filter__group">
        <label className="task-filter__label" htmlFor="filter-sort">
          Сортировка
        </label>
        <select
          id="filter-sort"
          className="task-filter__select"
          value={filters.sort}
          onChange={(e) => onChange({ ...filters, sort: e.target.value })}
        >
          <option value="due_date:asc">По дедлайну</option>
          <option value="title:asc">По названию</option>
        </select>
      </div>


      <button type="button" className="task-filter__reset" onClick={onReset}>
        Сбросить
      </button>
    </section>
  )
}


export default TaskFilter