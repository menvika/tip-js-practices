import { buildListTasksQuery, buildUpdateTaskQuery, taskColumns } from './query-builders.js';
import { categories as seedCategories, tasks as seedTasks } from './seed-data.js';

const noFilters = { completed: null, priority: null, categoryId: null, q: '' };

export function createPostgresStore(pool) {
  if (!pool || typeof pool.query !== 'function') throw new TypeError('Требуется пул PostgreSQL.');

  return {
    async ping() {
      const result = await pool.query('SELECT 1 AS ok');
      return result.rows[0]?.ok === 1;
    },

    async listCategories() {
      const result = await pool.query('SELECT id, name FROM public.categories ORDER BY id');
      return result.rows;
    },

    async listTasks(filters = noFilters) {
      const query = buildListTasksQuery(filters);
      const result = await pool.query(query);
      return result.rows;
    },

    async getTask(id) {
      const result = await pool.query(
        `SELECT ${taskColumns} FROM public.tasks WHERE id = $1`,
        [id],
      );
      return result.rows[0] ?? null;
    },

    async createTask(value) {
      const result = await pool.query(
        `INSERT INTO public.tasks (title, priority, category_id)
         VALUES ($1, $2, $3)
         RETURNING ${taskColumns}`,
        [value.title, value.priority, value.categoryId],
      );
      return result.rows[0];
    },

    async updateTask(id, changes) {
      const result = await pool.query(buildUpdateTaskQuery(id, changes));
      return result.rows[0] ?? null;
    },

    async deleteTask(id) {
      const result = await pool.query(
        'DELETE FROM public.tasks WHERE id = $1',
        [id],
      );
      return result.rowCount === 1;
    },

    async reset() {
      const client = await pool.connect();
      let transactionStarted = false;
      try {
        await client.query('BEGIN');
        transactionStarted = true;
        await client.query('DELETE FROM public.tasks');
        await client.query('DELETE FROM public.categories');

        const categoryValues = seedCategories.flatMap(category => [category.id, category.name]);
        const categoryRows = seedCategories.map((_, index) => {
          const first = index * 2 + 1;
          return `($${first}, $${first + 1})`;
        });
        await client.query(
          `INSERT INTO public.categories (id, name) VALUES ${categoryRows.join(', ')}`,
          categoryValues,
        );

        const taskValues = seedTasks.flatMap(task => [
          task.id, task.title, task.completed, task.priority, task.categoryId,
        ]);
        const taskRows = seedTasks.map((_, index) => {
          const first = index * 5 + 1;
          return `($${first}, $${first + 1}, $${first + 2}, $${first + 3}, $${first + 4})`;
        });
        await client.query(
          `INSERT INTO public.tasks (id, title, completed, priority, category_id)
           VALUES ${taskRows.join(', ')}`,
          taskValues,
        );

        await client.query(`
          SELECT setval(
            pg_get_serial_sequence('public.categories', 'id')::regclass,
            COALESCE((SELECT max(id) FROM public.categories), 1),
            EXISTS (SELECT 1 FROM public.categories)
          )
        `);
        await client.query(`
          SELECT setval(
            pg_get_serial_sequence('public.tasks', 'id')::regclass,
            COALESCE((SELECT max(id) FROM public.tasks), 1),
            EXISTS (SELECT 1 FROM public.tasks)
          )
        `);

        await client.query('COMMIT');
        transactionStarted = false;
        return { reset: true, total: seedTasks.length };
      } catch (error) {
        if (transactionStarted) {
          try {
            await client.query('ROLLBACK');
          } catch {
            // Сохраняем исходную ошибку, а соединение всё равно освобождаем.
          }
        }
        throw error;
      } finally {
        client.release();
      }
    },
  };
}
