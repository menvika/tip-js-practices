import { ApiError } from './errors.js';

const ALLOWED_FILTERS = new Set(['completed', 'priority', 'categoryId', 'q']);
const ALLOWED_PRIORITIES = new Set(['low', 'medium', 'high']);

export function parsePositiveId(raw) {
  if (typeof raw !== 'string' || !/^[1-9]\d*$/.test(raw)) return null;
  const value = Number(raw);
  return Number.isSafeInteger(value) ? value : null;
}

export function parseFilters(searchParams) {
  for (const [name, value] of searchParams) {
    if (!ALLOWED_FILTERS.has(name)) {
      throw new ApiError(400, 'INVALID_QUERY', `Неизвестный параметр: ${name}.`);
    }
    if (searchParams.getAll(name).length > 1) {
      throw new ApiError(400, 'INVALID_QUERY', `Параметр ${name} нельзя повторять.`);
    }
  }

  let completed = null;
  if (searchParams.has('completed')) {
    const raw = searchParams.get('completed');
    if (raw !== 'true' && raw !== 'false') {
      throw new ApiError(400, 'INVALID_QUERY', 'Параметр completed должен быть true или false.');
    }
    completed = raw === 'true';
  }

  let priority = null;
  if (searchParams.has('priority')) {
    priority = searchParams.get('priority');
    if (!ALLOWED_PRIORITIES.has(priority)) {
      throw new ApiError(400, 'INVALID_QUERY', 'Недопустимый приоритет.');
    }
  }

  let categoryId = null;
  if (searchParams.has('categoryId')) {
    categoryId = parsePositiveId(searchParams.get('categoryId'));
    if (categoryId === null) {
      throw new ApiError(400, 'INVALID_QUERY', 'categoryId должен быть положительным целым числом.');
    }
  }

  const q = (searchParams.get('q') ?? '').trim();
  if (q.length > 100) {
    throw new ApiError(400, 'INVALID_QUERY', 'Поисковый запрос не должен превышать 100 символов.');
  }

  return { completed, priority, categoryId, q };
}
export function validateTaskDraft(body) {
  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    throw new ApiError(400, 'INVALID_BODY', 'Тело запроса должно быть объектом.');
  }

  if (typeof body.title !== 'string' || body.title.trim().length === 0) {
    throw new ApiError(400, 'INVALID_BODY', 'Название задачи не должно быть пустым.');
  }

  if (body.title.trim().length > 100) {
    throw new ApiError(400, 'INVALID_BODY', 'Название задачи не должно превышать 100 символов.');
  }

  return { title: body.title.trim() };
}
