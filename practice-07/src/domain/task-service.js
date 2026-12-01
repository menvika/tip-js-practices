const PRIORITIES = new Set(["low", "medium", "high"]);

export function validateTaskDraft(draft, categories) {
  const source = draft && typeof draft === "object" ? draft : {};
  const errors = {};
  const title = typeof source.title === "string" ? source.title.trim() : "";
  const priority = source.priority;
  const categoryText = source.categoryId;
  const categoryId = typeof categoryText === "number" && Number.isSafeInteger(categoryText)
    ? categoryText
    : typeof categoryText === "string" && /^\d+$/.test(categoryText)
      ? Number(categoryText)
      : NaN;

  if (!title) errors.title = "Введите название задачи.";
  else if (title.length > 100) errors.title = "Название должно содержать не более 100 символов.";
  if (!PRIORITIES.has(priority)) errors.priority = "Выберите приоритет.";
  if (!Array.isArray(categories) || !categories.some((category) => category.id === categoryId)) {
    errors.categoryId = "Выберите существующую категорию.";
  }

  if (Object.keys(errors).length > 0) return { valid: false, value: null, errors };
  return { valid: true, value: { title, priority, categoryId }, errors: {} };
}

export function selectTasks(tasks, filters = {}) {
  const query = typeof filters.q === "string" ? filters.q.trim().toLocaleLowerCase("ru") : "";
  return tasks.filter((task) => {
    if (query && !task.title.toLocaleLowerCase("ru").includes(query)) return false;
    if (filters.completed === "true" && task.completed !== true) return false;
    if (filters.completed === "false" && task.completed !== false) return false;
    if (filters.priority && task.priority !== filters.priority) return false;
    if (filters.categoryId && String(task.categoryId) !== String(filters.categoryId)) return false;
    return true;
  });
}

export function getTaskStats(tasks) {
  const completed = tasks.reduce((count, task) => count + Number(task.completed), 0);
  return { total: tasks.length, completed, active: tasks.length - completed };
}

export function addTask(tasks, value, id) {
  if (!Number.isSafeInteger(id) || id < 1 || tasks.some((task) => task.id === id)) {
    throw new TypeError("id должен быть положительным уникальным целым числом.");
  }
  return [...tasks, { id, ...value, completed: false }];
}

export function updateTask(tasks, id, value) {
  if (!tasks.some((task) => task.id === id)) return tasks;
  return tasks.map((task) => task.id === id
    ? { ...task, title: value.title, priority: value.priority, categoryId: value.categoryId }
    : task);
}

export function toggleTask(tasks, id) {
  if (!tasks.some((task) => task.id === id)) return tasks;
  return tasks.map((task) => task.id === id ? { ...task, completed: !task.completed } : task);
}

export function removeTask(tasks, id) {
  if (!tasks.some((task) => task.id === id)) return tasks;
  return tasks.filter((task) => task.id !== id);
}
