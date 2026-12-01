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
  const [saveError, setSaveError] = useState("");
  const editing = Boolean(initialTask);

  function update(field, value) {
    setDraft((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => ({ ...previous, [field]: "" }));
    setSaveError("");
    setNotice("");
  }

  function handleSubmit(event) {
    event.preventDefault();
    const result = validateTaskDraft(draft, categories);
    setErrors(result.errors);
    setSaveError("");
    setNotice("");
    if (!result.valid) return;

    if (!onSave(result.value)) {
      setSaveError("Не удалось сохранить задачу. Возможно, она уже удалена.");
      return;
    }
    setDraft(makeDraft(null, categories));
    setErrors({});
    setNotice(editing ? "Изменения сохранены." : "Задача добавлена.");
  }

  return (
    <section className="panel form-panel" aria-labelledby="form-title">
      <div className="section-heading">
        <div>
          <p className="eyebrow">{editing ? "Обнови детали" : "Добавь в план"}</p>
          <h2 id="form-title">{editing ? "Редактирование" : "Новая задача"}</h2>
        </div>
        <span className="form-mark" aria-hidden="true">{editing ? "✎" : "+"}</span>
      </div>
      <form className="task-form" noValidate onSubmit={handleSubmit}>
        <label className="field" htmlFor="task-title">
          <span>Название</span>
          <input id="task-title" name="title" type="text" value={draft.title}
            onChange={(event) => update("title", event.target.value)}
            placeholder="Например, подготовить отчёт" aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? "task-title-error" : undefined} autoComplete="off" />
          {errors.title && <small className="field-error" id="task-title-error">{errors.title}</small>}
        </label>
        <div className="task-form__row">
          <label className="field" htmlFor="task-priority">
            <span>Приоритет</span>
            <select id="task-priority" name="priority" value={draft.priority}
              onChange={(event) => update("priority", event.target.value)}
              aria-invalid={Boolean(errors.priority)} aria-describedby={errors.priority ? "task-priority-error" : undefined}>
              <option value="low">Низкий</option>
              <option value="medium">Средний</option>
              <option value="high">Высокий</option>
            </select>
            {errors.priority && <small className="field-error" id="task-priority-error">{errors.priority}</small>}
          </label>
          <label className="field" htmlFor="task-category">
            <span>Категория</span>
            <select id="task-category" name="categoryId" value={draft.categoryId}
              onChange={(event) => update("categoryId", event.target.value)}
              aria-invalid={Boolean(errors.categoryId)} aria-describedby={errors.categoryId ? "task-category-error" : undefined}>
              {categories.map((category) => <option key={category.id} value={String(category.id)}>{category.name}</option>)}
            </select>
            {errors.categoryId && <small className="field-error" id="task-category-error">{errors.categoryId}</small>}
          </label>
        </div>
        <div className="task-form__footer">
          <span className="form-feedback" role="status" aria-live="polite">{notice}</span>
          <div className="task-form__buttons">
            {editing && <button className="button button--quiet" type="button" onClick={onCancel}>Отмена</button>}
            <button className="button button--primary" type="submit">{editing ? "Сохранить" : "Добавить задачу"}</button>
          </div>
        </div>
        {saveError && <p className="form-error" role="alert">{saveError}</p>}
      </form>
    </section>
  );
}
