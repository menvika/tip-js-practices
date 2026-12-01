export default function TaskStats({ stats }) {
  return (
    <p className="muted task-stats" aria-label="Статистика задач">
      Всего задач: {stats.total}; выполнено: {stats.completed}; в работе: {stats.active}.
    </p>
  );
}
