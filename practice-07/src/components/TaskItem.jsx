const PRIORITY_LABELS = { low: "Низкий", medium: "Средний", high: "Высокий" };

export default function TaskItem({ task, categoryName, onToggle, onEdit, onDelete }) {
  return (
    <li className={"task-card" + (task.completed ? " is-completed" : "")}>
      <h3 className="task-title">{task.title}</h3>
      <div className="task-meta">
        <span className="task-status">{task.completed ? "Выполнена" : "В работе"}</span>
        <span>Приоритет: {PRIORITY_LABELS[task.priority]}</span>
        <span>Категория: {categoryName}</span>
      </div>
      <div className="task-actions" aria-label={"Действия для задачи «" + task.title + "»"}>
        <button type="button" onClick={() => onToggle(task.id)}>
          {task.completed ? "Вернуть в работу" : "Отметить выполненной"}
        </button>
        <button type="button" onClick={() => onEdit(task.id)}>Изменить</button>
        <button type="button" data-action="delete" onClick={() => onDelete(task.id)}>Удалить</button>
      </div>
    </li>
  );
}
