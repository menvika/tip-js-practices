import TaskItem from "./TaskItem.jsx";
import TaskStats from "./TaskStats.jsx";

export default function TaskList({ tasks, categories, totalTasks, stats, message, onToggle, onEdit, onDelete }) {
  const categoryNames = new Map(categories.map((category) => [category.id, category.name]));

  return (
    <section className="panel" aria-labelledby="list-heading">
      <div className="panel-heading">
        <h2 id="list-heading">Список задач</h2>
        <p className="counter">Найдено: <strong>{tasks.length}</strong></p>
      </div>
      <TaskStats stats={stats} />
      <p className="operation-message" role="status" aria-live="polite">{message}</p>
      {tasks.length === 0 ? (
        <div className="list-state" role="status" aria-live="polite">
          <p>{totalTasks === 0 ? "Список задач пуст." : "По заданным условиям задачи не найдены."}</p>
        </div>
      ) : (
        <ul className="task-list" aria-label="Задачи">
          {tasks.map((task) => (
            <TaskItem key={task.id} task={task}
              categoryName={categoryNames.get(task.categoryId) ?? "Без категории"}
              onToggle={onToggle} onEdit={onEdit} onDelete={onDelete} />
          ))}
        </ul>
      )}
    </section>
  );
}
