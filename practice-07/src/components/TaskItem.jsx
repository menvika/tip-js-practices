const PRIORITY_LABELS = {
  low: "Низкий приоритет",
  medium: "Средний приоритет",
  high: "Высокий приоритет",
};

export default function TaskItem({ task, categoryName, onToggle, onEdit, onDelete }) {
  return (
    <li className={"task-card" + (task.completed ? " task-card--completed" : "")}>
      <button className="task-card__check" type="button"
        aria-label={(task.completed ? "Вернуть в работу: " : "Завершить: ") + task.title}
        onClick={() => onToggle(task.id)}>
        <span aria-hidden="true">{task.completed ? "✓" : ""}</span>
      </button>
      <div className="task-card__main">
        <div className="task-card__topline">
          <span className={"priority priority--" + task.priority}>{PRIORITY_LABELS[task.priority]}</span>
          <span className="task-card__category">{categoryName}</span>
        </div>
        <h3 className="task-card__title">{task.title}</h3>
        <p className="task-card__status">{task.completed ? "Выполнена" : "В работе"}</p>
      </div>
      <div className="task-card__actions" aria-label={"Действия для задачи «" + task.title + "»"}>
        <button className="icon-button" type="button" onClick={() => onEdit(task.id)} aria-label={"Редактировать: " + task.title}>
          <span aria-hidden="true">✎</span>
        </button>
        <button className="icon-button icon-button--danger" type="button" onClick={() => onDelete(task.id)} aria-label={"Удалить: " + task.title}>
          <span aria-hidden="true">×</span>
        </button>
      </div>
    </li>
  );
}
