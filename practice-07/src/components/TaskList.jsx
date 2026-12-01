import TaskItem from "./TaskItem.jsx";

export default function TaskList({ tasks, categories, totalTasks, onToggle, onEdit, onDelete }) {
  const categoryNames = new Map(categories.map((category) => [category.id, category.name]));
  return (
    <section className="panel task-list-panel" aria-labelledby="tasks-title">
      <div className="section-heading task-list-heading">
        <div>
          <p className="eyebrow">Твой план</p>
          <h2 id="tasks-title">Задачи <span className="count-pill">{tasks.length}</span></h2>
        </div>
        <p className="muted">{tasks.length} из {totalTasks}</p>
      </div>
      {tasks.length === 0 ? (
        <div className="empty-state">
          <span className="empty-state__icon" aria-hidden="true">⌕</span>
          <h3>Ничего не найдено</h3>
          <p>Попробуй изменить запрос или сбросить фильтры.</p>
        </div>
      ) : (
        <ul className="task-list">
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
