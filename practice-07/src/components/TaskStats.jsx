export default function TaskStats({ stats }) {
  return (
    <section className="stats" aria-label="Статистика задач">
      <StatCard label="Всего задач" value={stats.total} tone="blue" />
      <StatCard label="Выполнено" value={stats.completed} tone="green" />
      <StatCard label="В работе" value={stats.active} tone="amber" />
    </section>
  );
}

function StatCard({ label, value, tone }) {
  return (
    <article className={"stat-card stat-card--" + tone}>
      <span className="stat-card__label">{label}</span>
      <strong className="stat-card__value">{value}</strong>
    </article>
  );
}
