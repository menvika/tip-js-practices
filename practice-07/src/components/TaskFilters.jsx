import { useState } from "react";

const emptyFilters = { q: "", completed: "", priority: "", categoryId: "" };

export default function TaskFilters({ filters, categories, onApply, onReset }) {
  const [draft, setDraft] = useState(() => ({ ...filters }));

  function update(field, value) {
    setDraft((previous) => ({ ...previous, [field]: value }));
  }

  function handleReset() {
    setDraft(emptyFilters);
    onReset();
  }

  function handleSubmit(event) {
    event.preventDefault();
    onApply(draft);
  }

  return (
    <section className="panel" aria-labelledby="filters-heading">
      <h2 id="filters-heading">Фильтры</h2>
      <form onSubmit={handleSubmit}>
        <div className="filter-grid">
          <div className="field field-wide">
            <label htmlFor="filter-query">Поиск</label>
            <input id="filter-query" name="q" type="search" maxLength={100} placeholder="Фрагмент названия"
              value={draft.q} onChange={(event) => update("q", event.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="filter-completed">Статус</label>
            <select id="filter-completed" name="completed" value={draft.completed}
              onChange={(event) => update("completed", event.target.value)}>
              <option value="">Все</option>
              <option value="false">В работе</option>
              <option value="true">Выполненные</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="filter-priority">Приоритет</label>
            <select id="filter-priority" name="priority" value={draft.priority}
              onChange={(event) => update("priority", event.target.value)}>
              <option value="">Все</option>
              <option value="low">Низкий</option>
              <option value="medium">Средний</option>
              <option value="high">Высокий</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="filter-category">Категория</label>
            <select id="filter-category" name="categoryId" value={draft.categoryId}
              onChange={(event) => update("categoryId", event.target.value)}>
              <option value="">Все</option>
              {categories.map((category) => <option key={category.id} value={String(category.id)}>{category.name}</option>)}
            </select>
          </div>
        </div>
        <div className="form-actions">
          <button type="submit">Применить</button>
          <button className="button-secondary" type="button" onClick={handleReset}>Сбросить фильтры</button>
        </div>
      </form>
    </section>
  );
}
