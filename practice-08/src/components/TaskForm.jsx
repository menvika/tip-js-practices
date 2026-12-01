import { useRef, useState } from "react";
import { validateTaskDraft } from "../form-validation.js";

function makeDraft(task, categories) {
  if (task) return { title: task.title, priority: task.priority, categoryId: String(task.categoryId) };
  return { title: "", priority: "medium", categoryId: String(categories[0]?.id ?? "") };
}

export default function TaskForm({ categories, initialTask = null, onSave, onCancel, onReset, disabled, resetDisabled }) {
  const [draft, setDraft] = useState(() => makeDraft(initialTask, categories));
  const [errors, setErrors] = useState({});
  const submitting = useRef(false);
  const editing = Boolean(initialTask);

  function change(event) {
    const { name, value } = event.target;
    setDraft((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: "", submit: "" }));
  }

  async function submit(event) {
    event.preventDefault();
    if (disabled || submitting.current) return;
    const result = validateTaskDraft(draft, categories);
    setErrors(result.errors);
    if (!result.valid) return;

    submitting.current = true;
    try {
      const saved = await onSave(result.value);
      if (saved && !editing) setDraft(makeDraft(null, categories));
    } catch (error) {
      setErrors((previous) => ({ ...previous, submit: error.message || "Ошибка сохранения." }));
    } finally {
      submitting.current = false;
    }
  }

  return (
    <section className="panel" aria-labelledby="editor-heading">
      <div className="panel-heading">
        <div>
          <h2 id="editor-heading">{editing ? "Редактирование задачи" : "Добавление задачи"}</h2>
          <p className="muted">{editing ? "Измените данные задачи." : "Идентификатор назначает сервер."}</p>
        </div>
        <button className="button-secondary" type="button" onClick={onReset} disabled={resetDisabled}>
          Восстановить учебные данные
        </button>
      </div>

      <form onSubmit={submit} noValidate>
        <div className="form-grid">
          <div className="field field-wide">
            <label htmlFor="task-title">Название</label>
            <input id="task-title" name="title" type="text" maxLength={100} required value={draft.title}
              onChange={change} disabled={disabled} aria-invalid={Boolean(errors.title)}
              aria-describedby="task-title-hint task-title-error" />
            <small id="task-title-hint">От 1 до 100 символов после удаления пробелов по краям.</small>
            <p id="task-title-error" className="field-error" aria-live="polite">{errors.title}</p>
          </div>

          <div className="field">
            <label htmlFor="task-priority">Приоритет</label>
            <select id="task-priority" name="priority" value={draft.priority} onChange={change}
              disabled={disabled} aria-invalid={Boolean(errors.priority)} aria-describedby="task-priority-error">
              <option value="medium">Средний</option>
              <option value="low">Низкий</option>
              <option value="high">Высокий</option>
            </select>
            <p id="task-priority-error" className="field-error" aria-live="polite">{errors.priority}</p>
          </div>

          <div className="field">
            <label htmlFor="task-category">Категория</label>
            <select id="task-category" name="categoryId" value={draft.categoryId} onChange={change}
              disabled={disabled} aria-invalid={Boolean(errors.categoryId)} aria-describedby="task-category-error">
              {categories.map((category) => <option key={category.id} value={String(category.id)}>{category.name}</option>)}
            </select>
            <p id="task-category-error" className="field-error" aria-live="polite">{errors.categoryId}</p>
          </div>
        </div>

        {errors.submit && <p className="operation-message is-error" role="alert">{errors.submit}</p>}
        <div className="form-actions">
          <button type="submit" disabled={disabled}>{editing ? "Сохранить" : "Добавить задачу"}</button>
          {editing && <button className="button-secondary" type="button" onClick={onCancel} disabled={disabled}>Отменить редактирование</button>}
        </div>
      </form>
    </section>
  );
}
