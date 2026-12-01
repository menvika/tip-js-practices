import { Router } from 'express';
import { ApiError } from './errors.js';
import { parsePositiveId, parseFilters } from './validation.js';

export function createRouter(store) {
  const router = Router({ caseSensitive: true });

  router.get('/health', (req, res) => res.json({ data: { status: 'ok' } }));

  router.get('/categories', (req, res) => {
    const categories = store.listCategories();
    return res.json({ data: categories, meta: { total: categories.length } });
  });

  router.get('/tasks', (req, res) => {
    const url = new URL(req.originalUrl, 'http://localhost');
    const filters = parseFilters(url.searchParams);
    const tasks = store.listTasks(filters);
    return res.json({ data: tasks, meta: { total: tasks.length, filters } });
  });

  router.get('/tasks/:id', (req, res, next) => {
    const id = parsePositiveId(req.params.id);
    if (id === null) {
      return next(new ApiError(400, 'INVALID_ID', 'Некорректный id задачи.'));
    }
    const task = store.getTask(id);
    if (task === null) {
      return next(new ApiError(404, 'TASK_NOT_FOUND', 'Задача не найдена.', { id }));
    }
    return res.json({ data: task });
  });

  router.all(['/health', '/categories', '/tasks', '/tasks/:id'], (req, res, next) => {
    res.set('Allow', 'GET, HEAD, OPTIONS');
    return next(new ApiError(405, 'METHOD_NOT_ALLOWED', 'Метод не поддерживается.'));
  });

  return router;
}
