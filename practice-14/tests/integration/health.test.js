import assert from 'node:assert/strict';
import test from 'node:test';
import { createApp } from '../../src/app.js';
import { createFakeStore } from '../support/fake-store.js';
import { request, startServer } from '../support/http.js';

async function withApi(store, run) {
  const running = await startServer(
    createApp({
      store,
      releaseVersion: '1.0.0',
      logger: { info() {}, warn() {}, error() {}, debug() {} },
    }),
  );
  try {
    await run(running.origin);
  } finally {
    await running.close();
  }
}

test('GET /health/live отвечает 200 без обращения к PostgreSQL', async () => {
  const store = {
    ...createFakeStore(),
    async ping() {
      throw new Error('Database must not be used by liveness.');
    },
  };
  await withApi(store, async (origin) => {
    const answer = await request(origin, '/health/live');
    assert.equal(answer.response.status, 200);
    assert.deepEqual(answer.body, { status: 'ok' });
    assert.ok(answer.response.headers.get('x-request-id'));
    assert.match(answer.response.headers.get('access-control-expose-headers'), /x-request-id/i);
  });
});

test('GET /health/ready отвечает 200 и сообщает версию при доступной базе', async () => {
  await withApi(createFakeStore(), async (origin) => {
    const answer = await request(origin, '/health/ready');
    assert.equal(answer.response.status, 200);
    assert.deepEqual(answer.body, { status: 'ready', version: '1.0.0' });
  });
});

test('GET /health/ready отвечает 503 без внутренних деталей при отказе базы', async () => {
  const store = {
    ...createFakeStore(),
    async ping() {
      throw Object.assign(new Error('secret connection detail'), { code: '08006' });
    },
  };
  await withApi(store, async (origin) => {
    const answer = await request(origin, '/health/ready');
    assert.equal(answer.response.status, 503);
    assert.deepEqual(answer.body, { status: 'not_ready', version: '1.0.0' });
    assert.doesNotMatch(JSON.stringify(answer.body), /secret|08006/);
  });
});
