export default function TaskFilters({ filters, categories, onChange, onRefresh }) {
  function change(event) {
    onChange({ ...filters, [event.target.name]: event.target.value });
  }

  function reset() {
    onChange({ q: "", completed: "", priority: "", categoryId: "" });
  }

  return (
    <section className="panel" aria-labelledby="filters-heading">
      <h2 id="filters-heading">Фильтры</h2>
      <form onSubmit={(event) => event.preventDefault()}>
        <div className="filter-grid">
          <div className="field field-wide">
            <label htmlFor="filter-query">Поиск</label>
            <input id="filter-query" name="q" type="search" maxLength={100} placeholder="Фрагмент названия"
              value={filters.q} onChange={change} />
          </div>
          <div className="field">
            <label htmlFor="filter-completed">Статус</label>
            <select id="filter-completed" name="completed" value={filters.completed} onChange={change}>
              <option value="">Все</option>
              <option value="false">В работе</option>
              <option value="true">Выполненные</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="filter-priority">Приоритет</label>
            <select id="filter-priority" name="priority" value={filters.priority} onChange={change}>
              <option value="">Все</option>
              <option value="low">Низкий</option>
              <option value="medium">Средний</option>
              <option value="high">Высокий</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="filter-category">Категория</label>
            <select id="filter-category" name="categoryId" value={filters.categoryId} onChange={change}>
              <option value="">Все</option>
              {categories.map((category) => <option key={category.id} value={String(category.id)}>{category.name}</option>)}
            </select>
          </div>
        </div>
        <div className="form-actions">
          <button className="button-secondary" type="button" onClick={reset}>Сбросить фильтры</button>
          <button className="button-secondary" type="button" onClick={onRefresh}>Обновить</button>
        </div>
      </form>
    </section>
  );
}
