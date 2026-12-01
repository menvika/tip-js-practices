import { useState } from "react";
import { validateTaskDraft } from "../domain/task-service.js";

function makeDraft(task, categories) {
  if (task) return { title: task.title, priority: task.priority, categoryId: String(task.categoryId) };
  return { title: "", priority: "medium", categoryId: categories.length ? String(categories[0].id) : "" };
}

export default function TaskForm({ categories, initialTask = null, onSave, onCancel }) {
  const [draft, setDraft] = useState(() => makeDraft(initialTask, categories));
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState("");
  const editing = Boolean(initialTask);

  function update(field, value) {
    setDraft((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => ({ ...previous, [field]: "" }));
    setNotice("");
  }

  function handleSubmit(event) {
    event.preventDefault();
    const result = validateTaskDraft(draft, categories);
    setErrors(result.errors);
    setNotice("");
    if (!result.valid) return;
    if (!onSave(result.value)) return;
    setDraft(makeDraft(null, categories));
    setErrors({});
    setNotice(editing ? "Изменения сохранены." : "Задача добавлена.");
  }

  return (
    <section className="panel" aria-labelledby="editor-heading">
      <div className="panel-heading">
        <div>
          <h2 id="editor-heading">{editing ? "Редактирование задачи" : "Добавление задачи"}</h2>
          <p className="muted">{editing ? "Измените данные задачи." : "Идентификатор назначается приложением."}</p>
        </div>
      </div>
      <form onSubmit={handleSubmit} noValidate>
        <div className="form-grid">
          <div className="field field-wide">
            <label htmlFor="task-title">Название</label>
            <input id="task-title" name="title" type="text" maxLength={100} required value={draft.title}
              onChange={(event) => update("title", event.target.value)}
              aria-invalid={Boolean(errors.title)} aria-describedby="task-title-hint task-title-error" />
            <small id="task-title-hint">От 1 до 100 символов после удаления пробелов по краям.</small>
            <p id="task-title-error" className="field-error" aria-live="polite">{errors.title}</p>
          </div>

          <div className="field">
            <label htmlFor="task-priority">Приоритет</label>
            <select id="task-priority" name="priority" value={draft.priority}
              onChange={(event) => update("priority", event.target.value)}
              aria-invalid={Boolean(errors.priority)} aria-describedby="task-priority-error">
              <option value="medium">Средний</option>
              <option value="low">Низкий</option>
              <option value="high">Высокий</option>
            </select>
            <p id="task-priority-error" className="field-error" aria-live="polite">{errors.priority}</p>
          </div>

          <div className="field">
            <label htmlFor="task-category">Категория</label>
            <select id="task-category" name="categoryId" value={draft.categoryId}
              onChange={(event) => update("categoryId", event.target.value)}
              aria-invalid={Boolean(errors.categoryId)} aria-describedby="task-category-error">
              {categories.map((category) => <option key={category.id} value={String(category.id)}>{category.name}</option>)}
            </select>
            <p id="task-category-error" className="field-error" aria-live="polite">{errors.categoryId}</p>
          </div>
        </div>

        <p className="operation-message" role="status" aria-live="polite">{notice}</p>
        <div className="form-actions">
          <button type="submit">{editing ? "Сохранить" : "Добавить задачу"}</button>
          {editing && <button className="button-secondary" type="button" onClick={onCancel}>Отменить редактирование</button>}
        </div>
      </form>
    </section>
  );
}
