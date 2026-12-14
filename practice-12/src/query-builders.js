export const taskColumns = `
  id,
  title,
  completed,
  priority,
  category_id AS "categoryId"`;

// В LIKE/ILIKE символы %, _ и \ имеют специальный смысл. API ПР10 выполнял
// буквальный поиск подстроки, поэтому перед добавлением % их нужно экранировать.
export function escapeLikePattern(value) {
  return value.replace(/[\\%_]/g, '\\$&');
}

export function buildListTasksQuery(filters) {
  const conditions = [];
  const values = [];
  const addCondition = (sql, value) => {
    values.push(value);
    conditions.push(sql.replace('?', `$${values.length}`));
  };

  if (filters.completed !== null && filters.completed !== undefined) {
    addCondition('completed = ?', filters.completed);
  }
  if (filters.priority !== null && filters.priority !== undefined) {
    addCondition('priority = ?', filters.priority);
  }
  if (filters.categoryId !== null && filters.categoryId !== undefined) {
    addCondition('category_id = ?', filters.categoryId);
  }
  if (filters.q) {
    values.push(`%${escapeLikePattern(filters.q)}%`);
    conditions.push(`title ILIKE $${values.length} ESCAPE '\\'`);
  }

  const where = conditions.length > 0 ? ` WHERE ${conditions.join(' AND ')}` : '';
  return {
    text: `SELECT ${taskColumns} FROM public.tasks${where} ORDER BY id`,
    values,
  };
}

export function buildUpdateTaskQuery(id, changes) {
  if (changes === null || typeof changes !== 'object' || Array.isArray(changes)) {
    throw new TypeError('Изменения задачи должны быть объектом.');
  }

  const fields = [
    ['title', 'title'],
    ['completed', 'completed'],
    ['priority', 'priority'],
    ['categoryId', 'category_id'],
  ];
  const keys = Object.keys(changes);
  const unknown = keys.filter(key => !fields.some(([input]) => input === key));
  if (unknown.length > 0) {
    throw new TypeError(`Неизвестное поле UPDATE: ${unknown[0]}.`);
  }

  const values = [];
  const assignments = [];
  for (const [input, column] of fields) {
    if (!Object.hasOwn(changes, input)) continue;
    values.push(changes[input]);
    assignments.push(`${column} = $${values.length}`);
  }
  if (assignments.length === 0) throw new TypeError('Набор изменений пуст.');

  values.push(id);
  return {
    text: `UPDATE public.tasks SET ${assignments.join(', ')} WHERE id = $${values.length} RETURNING ${taskColumns}`,
    values,
  };
}
