import { useMemo, useState } from "react";
import { categories, tasks as initialTasks } from "./data.js";
import { addTask, getTaskStats, removeTask, selectTasks, toggleTask, updateTask } from "./domain/task-service.js";
import TaskFilters from "./components/TaskFilters.jsx";
import TaskForm from "./components/TaskForm.jsx";
import TaskList from "./components/TaskList.jsx";
import TaskStats from "./components/TaskStats.jsx";
import { createInitialFilters } from "./variant.js";

export default function App() {
  const [tasks, setTasks] = useState(() => initialTasks.map((task) => ({ ...task })));
  const [filters, setFilters] = useState(createInitialFilters);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const visibleTasks = useMemo(() => selectTasks(tasks, filters), [tasks, filters]);
  const stats = useMemo(() => getTaskStats(tasks), [tasks]);
  const editingTask = tasks.find((task) => task.id === editingId) ?? null;

  function saveTask(value) {
    if (editingId === null) {
      setTasks((previous) => {
        const nextId = previous.reduce((maximum, task) => Math.max(maximum, task.id), 0) + 1;
        return addTask(previous, value, nextId);
      });
      setMessage("Новая задача добавлена в список.");
      return true;
    }
    if (!tasks.some((task) => task.id === editingId)) return false;
    setTasks((previous) => updateTask(previous, editingId, value));
    setEditingId(null);
    setMessage("Изменения сохранены.");
    return true;
  }

  function beginEdit(id) {
    if (!tasks.some((task) => task.id === id)) return;
    setEditingId(id);
    setMessage("");
  }

  function cancelEdit() {
    setEditingId(null);
    setMessage("Редактирование отменено.");
  }

  function handleToggle(id) {
    setTasks((previous) => toggleTask(previous, id));
    setMessage("Статус задачи изменён.");
  }

  function handleDelete(id) {
    const task = tasks.find((item) => item.id === id);
    if (!task || !window.confirm("Удалить задачу «" + task.title + "»?")) return;
    setTasks((previous) => removeTask(previous, id));
    if (editingId === id) setEditingId(null);
    setMessage("Задача удалена.");
  }

  function resetFilters() {
    setFilters({ q: "", completed: "", priority: "", categoryId: "" });
    setMessage("Фильтры сброшены.");
  }

  return (
    <main className="app-shell">
      <header className="hero">
        <div className="hero__content">
          <p className="eyebrow eyebrow--light">Практическая работа 07 · React</p>
          <h1>Дела становятся проще, когда они записаны.</h1>
          <p className="hero__lead">Собери список, расставь приоритеты и двигайся по одному шагу.</p>
        </div>
        <div className="hero__note">
          <span className="hero__note-icon" aria-hidden="true">✦</span>
          <span>Данные хранятся в памяти страницы</span>
        </div>
      </header>

      <div className="content-grid">
        <div className="content-main">
          <TaskStats stats={stats} />
          <TaskFilters filters={filters} categories={categories} onChange={setFilters} onReset={resetFilters} />
          <TaskList tasks={visibleTasks} categories={categories} totalTasks={tasks.length}
            onToggle={handleToggle} onEdit={beginEdit} onDelete={handleDelete} />
        </div>
        <aside className="content-aside">
          <TaskForm key={editingId ?? "new"} categories={categories} initialTask={editingTask}
            onSave={saveTask} onCancel={cancelEdit} />
          <p className="app-message" role="status" aria-live="polite">{message}</p>
          <div className="memory-note">
            <span className="memory-note__dot" aria-hidden="true" />
            <p>После обновления страницы исходный набор восстановится. Это ожидаемое поведение ПР7.</p>
          </div>
        </aside>
      </div>

      <footer className="app-footer">
        <span>Планируй бережно. Выполняй последовательно.</span>
        <span>Практика 07 · React + Vite</span>
      </footer>
    </main>
  );
}
