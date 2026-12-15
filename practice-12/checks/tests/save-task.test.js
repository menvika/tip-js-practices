
import test from 'node:test';
import assert from 'node:assert/strict';
import pg from 'pg';

const { Pool } = pg;

test('задача сохраняется в PostgreSQL и читается обратно', async () => {
  const connectionString = process.env.DATABASE_URL;

  assert.ok(connectionString, 'Не задан DATABASE_URL');

  const pool = new Pool({ connectionString });

  try {
    const title = `Тест сохранения ${Date.now()}`;

    const inserted = await pool.query(
      `INSERT INTO public.tasks (title, completed, priority, category_id)
       VALUES ($1, false, 'high', 2)
       RETURNING id, title, completed, priority, category_id`,
      [title],
    );

    const savedTask = inserted.rows[0];

    const selected = await pool.query(
      `SELECT id, title, completed, priority, category_id
       FROM public.tasks
       WHERE id = $1`,
      [savedTask.id],
    );

    assert.equal(selected.rowCount, 1);
    assert.equal(selected.rows[0].title, title);
    assert.equal(selected.rows[0].completed, false);
    assert.equal(selected.rows[0].priority, 'high');

    console.log('Сохранённая и прочитанная задача:');
    console.table(selected.rows);
  } finally {
    await pool.end();
  }
});
