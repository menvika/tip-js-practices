export default function TaskFilters({ filters, categories, onChange, onReset }) {
  function update(field, value) {
    onChange({ ...filters, [field]: value });
  }

  return (
    <section className="panel filters" aria-labelledby="filters-title">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Найди нужное</p>
          <h2 id="filters-title">Фильтры</h2>
        </div>
        <button className="button button--quiet" type="button" onClick={onReset}>Сбросить</button>
      </div>
      <label className="field">
        <span>Поиск по названию</span>
        <input type="search" value={filters.q} onChange={(event) => update("q", event.target.value)} placeholder="Например, «проверить»" />
      </label>
      <div className="filters__row">
        <label className="field">
          <span>Статус</span>
          <select value={filters.completed} onChange={(event) => update("completed", event.target.value)}>
            <option value="">Все статусы</option>
            <option value="false">В работе</option>
            <option value="true">Выполненные</option>
          </select>
        </label>
        <label className="field">
          <span>Приоритет</span>
          <select value={filters.priority} onChange={(event) => update("priority", event.target.value)}>
            <option value="">Любой приоритет</option>
            <option value="low">Низкий</option>
            <option value="medium">Средний</option>
            <option value="high">Высокий</option>
          </select>
        </label>
        <label className="field">
          <span>Категория</span>
          <select value={filters.categoryId} onChange={(event) => update("categoryId", event.target.value)}>
            <option value="">Все категории</option>
            {categories.map((category) => <option key={category.id} value={String(category.id)}>{category.name}</option>)}
          </select>
        </label>
      </div>
    </section>
  );
}
