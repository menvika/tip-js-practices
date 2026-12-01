const priorityLabels = { low: "Низкий", medium: "Средний", high: "Высокий" };

export default function TaskList({ tasks, categories, meta, status, error, mutationError, pending, notice, disabled, onEdit, onToggle, onDelete }) {
  const categoryNames = new Map(categories.map((category) => [category.id, category.name]));
  const completed = tasks.filter((task) => task.completed).length;

  return (
    <section className="panel" aria-labelledby="list-heading" aria-busy={status === "loading"}>
      <div className="panel-heading">
        <h2 id="list-heading">Список задач</h2>
        <p className="counter">Найдено: <strong>{meta.total}</strong></p>
      </div>

      <p className="muted task-stats">
        В последней полученной выборке: {meta.total}; выполнено: {completed}.
      </p>
      {status === "loading" && (
        <div className="list-state" data-kind="loading" role="status" aria-live="polite">
          <p>Загрузка… Предыдущие данные могут быть устаревшими.</p>
        </div>
      )}
      {status === "error" && (
        <div className="list-state" data-kind="error" role="status" aria-live="polite">
          <p>Не удалось обновить список: {error?.message || "ошибка запроса"}. Показан последний успешный результат. Для повтора нажмите «Обновить» в фильтрах.</p>
        </div>
      )}
      {status === "ready" && tasks.length === 0 && (
        <div className="list-state" role="status" aria-live="polite">
          <p>По выбранным условиям задач нет.</p>
        </div>
      )}
      {notice && <p className="operation-message is-success" role="status" aria-live="polite">{notice}</p>}
      {mutationError && (
        <p className="operation-message is-error" role="alert">
          Изменение не подтверждено: {mutationError.message}. При сетевой ошибке обновите список перед повтором.
        </p>
      )}

      {tasks.length > 0 && (
        <ul className="task-list" aria-label="Задачи">
          {tasks.map((task) => (
            <li className={"task-card" + (task.completed ? " is-completed" : "")} key={task.id}>
              <h3 className="task-title">{task.title}</h3>
              <div className="task-meta">
                <span className="task-status">{task.completed ? "Выполнена" : "В работе"}</span>
                <span>Приоритет: {priorityLabels[task.priority]}</span>
                <span>Категория: {categoryNames.get(task.categoryId) ?? "Неизвестная категория"}</span>
              </div>
              <div className="task-actions" aria-label={"Действия для задачи «" + task.title + "»"}>
                <button type="button" disabled={disabled || pending} onClick={() => onToggle(task)}>
                  {task.completed ? "Вернуть в работу" : "Отметить выполненной"}
                </button>
                <button type="button" disabled={disabled || pending} onClick={() => onEdit(task)}>Изменить</button>
                <button type="button" data-action="delete" disabled={disabled || pending} onClick={() => onDelete(task)}>Удалить</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
