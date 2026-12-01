import { useState } from "react";
import { api, apiBaseUrl } from "./config.js";
import { createInitialFilters } from "./variant.js";
import { useTaskData } from "./hooks/useTaskData.js";
import TaskForm from "./components/TaskForm.jsx";
import TaskFilters from "./components/TaskFilters.jsx";
import TaskList from "./components/TaskList.jsx";

export default function App() {
  const [filters, setFilters] = useState(createInitialFilters);
  const [editingTask, setEditingTask] = useState(null);
  const [notice, setNotice] = useState("");
  const data = useTaskData({ api, filters });
  const { tasks, categories, meta } = data.snapshot;
  const disabled = data.pending || data.status !== "ready";

  async function save(value) {
    setNotice("");
    const saved = await data.saveTask(editingTask?.id ?? null, value);
    if (saved) {
      setEditingTask(null);
      setNotice("Сохранено на сервере. Список обновляется.");
    }
    return saved;
  }

  async function toggle(task) {
    setNotice("");
    if (await data.toggleTask(task)) setNotice("Статус сохранён. Список обновляется.");
  }

  async function remove(task) {
    if (!window.confirm(`Удалить «${task.title}»?`)) return;
    setNotice("");
    if (await data.deleteTask(task.id)) {
      if (editingTask?.id === task.id) setEditingTask(null);
      setNotice("Задача удалена. Список обновляется.");
    }
  }

  async function reset() {
    if (!window.confirm("Восстановить учебный набор? Текущие изменения будут потеряны.")) return;
    setNotice("");
    if (await data.resetData()) {
      setEditingTask(null);
      setNotice("Учебный набор восстановлен.");
    }
  }

  return (
    <main className="page">
      <header className="page-header">
        <p className="eyebrow">Технологии индустриального программирования / ПР8</p>
        <h1>Список задач</h1>
        <p className="muted">API: <code>{apiBaseUrl}</code></p>
      </header>

      {categories.length > 0 && (
        <TaskForm key={editingTask?.id ?? "new"} categories={categories} initialTask={editingTask}
          onSave={save} onCancel={() => setEditingTask(null)} onReset={reset}
          disabled={disabled} resetDisabled={data.pending || data.status !== "ready"} />
      )}

      <TaskFilters filters={filters} categories={categories} onChange={setFilters} onRefresh={data.refresh} />

      <TaskList tasks={tasks} categories={categories} meta={meta} status={data.status}
        error={data.error} mutationError={data.mutationError} pending={data.pending} notice={notice}
        onRefresh={data.refresh} disabled={disabled} onEdit={setEditingTask}
        onToggle={toggle} onDelete={remove} />
    </main>
  );
}
