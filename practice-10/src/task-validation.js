import { ApiError } from './errors.js';

const priorities = new Set(['low', 'medium', 'high']);
const createFields = new Set(['title', 'priority', 'categoryId']);
const updateFields = new Set([...createFields, 'completed']);

export function validateTaskInput(value, { partial = false, categoryIds } = {}) {
  const details = Object.create(null);
  const isObject = value !== null && typeof value === 'object' && !Array.isArray(value);

  if (!isObject) {
    details.body = 'Тело запроса должно быть JSON-объектом.';
  } else {
    const allowed = partial ? updateFields : createFields;
    for (const key of Object.keys(value)) {
      if (!allowed.has(key)) details[key] = `Поле ${key} не разрешено.`;
    }

    if (partial && Object.keys(value).length === 0) {
      details.body = 'PATCH должен содержать хотя бы одно поле.';
    }

    const has = key => Object.hasOwn(value, key);
    if (!partial || has('title')) {
      if (!has('title')) {
        details.title = 'Название обязательно.';
      } else if (typeof value.title !== 'string' || value.title.trim().length < 1 || value.title.trim().length > 100) {
        details.title = 'Название должно содержать от 1 до 100 символов.';
      }
    }

    if (!partial || has('priority')) {
      if (!has('priority')) {
        details.priority = 'Приоритет обязателен.';
      } else if (!priorities.has(value.priority)) {
        details.priority = 'Приоритет должен быть low, medium или high.';
      }
    }

    if (!partial || has('categoryId')) {
      if (!has('categoryId')) {
        details.categoryId = 'Категория обязательна.';
      } else if (!Number.isSafeInteger(value.categoryId) || value.categoryId <= 0 || !categoryIds?.has(value.categoryId)) {
        details.categoryId = 'Укажите существующую категорию.';
      }
    }

    if (partial && has('completed') && typeof value.completed !== 'boolean') {
      details.completed = 'Статус должен иметь логическое значение.';
    }
  }

  if (Object.keys(details).length > 0) {
    throw new ApiError(400, 'VALIDATION_ERROR', 'Данные задачи не прошли проверку.', details);
  }

  const normalized = {};
  if (Object.hasOwn(value, 'title')) normalized.title = value.title.trim();
  if (Object.hasOwn(value, 'priority')) normalized.priority = value.priority;
  if (Object.hasOwn(value, 'categoryId')) normalized.categoryId = value.categoryId;
  if (partial && Object.hasOwn(value, 'completed')) normalized.completed = value.completed;
  return normalized;
}
