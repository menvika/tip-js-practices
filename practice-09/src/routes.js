import { Router } from 'express';
import { ApiError } from './errors.js';
import { parsePositiveId, parseFilters, validateTaskDraft } from './validation.js';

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

  router.post('/tasks', (req, res, next) => {
    try {
      const draft = validateTaskDraft(req.body);
      const task = store.createTask(draft.title);
      return res.status(201).json({ data: task });
    } catch (error) {
      return next(error);
    }
  });

  router.all(['/health', '/categories', '/tasks', '/tasks/:id'], (req, res, next) => {
    res.set('Allow', req.path === '/tasks'
      ? 'GET, HEAD, POST, OPTIONS'
      : 'GET, HEAD, OPTIONS');
    return next(new ApiError(405, 'METHOD_NOT_ALLOWED', 'Метод не поддерживается.'));
  });

  return router;
}
