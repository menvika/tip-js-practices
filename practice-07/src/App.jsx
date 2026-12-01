import { useMemo, useState } from "react";
import { categories, tasks as initialTasks } from "./data.js";
import { addTask, getTaskStats, removeTask, selectTasks, toggleTask, updateTask } from "./domain/task-service.js";
import TaskFilters from "./components/TaskFilters.jsx";
import TaskForm from "./components/TaskForm.jsx";
import TaskList from "./components/TaskList.jsx";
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
      setMessage("Задача добавлена.");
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
    <main className="page">
      <header className="page-header">
        <p className="eyebrow">Технологии индустриального программирования / ПР7</p>
        <h1>Список задач</h1>
      </header>

      <TaskForm key={editingId ?? "new"} categories={categories} initialTask={editingTask}
        onSave={saveTask} onCancel={cancelEdit} />
      <TaskFilters filters={filters} categories={categories} onApply={setFilters} onReset={resetFilters} />
      <TaskList tasks={visibleTasks} categories={categories} totalTasks={tasks.length} stats={stats}
        message={message} onToggle={handleToggle} onEdit={beginEdit} onDelete={handleDelete} />
    </main>
  );
}
