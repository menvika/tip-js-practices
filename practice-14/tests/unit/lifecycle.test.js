import assert from 'node:assert/strict';
import test from 'node:test';
import { createShutdown } from '../../src/lifecycle.js';

function makeLogger(events) {
  return {
    info(event, fields) {
      events.push({ level: 'info', event, fields });
    },
    error(event, fields) {
      events.push({ level: 'error', event, fields });
    },
  };
}

test('shutdown прекращает приём запросов, закрывает pool и пишет итоговый лог', async () => {
  const events = [];
  const order = [];
  const server = {
    close(callback) {
      order.push('server.close');
      setImmediate(callback);
    },
  };
  const pool = {
    async end() {
      order.push('pool.end');
    },
  };
  await createShutdown({ server, pool, logger: makeLogger(events) })('SIGTERM');
  assert.deepEqual(order, ['server.close', 'pool.end']);
  assert.deepEqual(
    events.map((event) => event.event),
    ['shutdown_started', 'shutdown_completed'],
  );
});

test('повторный shutdown возвращает тот же promise и не закрывает ресурсы дважды', async () => {
  let closes = 0;
  let ends = 0;
  const events = [];
  const shutdown = createShutdown({
    server: {
      close(callback) {
        closes += 1;
        setImmediate(callback);
      },
    },
    pool: {
      async end() {
        ends += 1;
      },
    },
    logger: makeLogger(events),
  });
  const first = shutdown('SIGINT');
  const second = shutdown('SIGTERM');
  assert.equal(first, second);
  await first;
  assert.equal(closes, 1);
  assert.equal(ends, 1);
  assert.equal(events.filter((event) => event.event === 'shutdown_started').length, 1);
});

test('shutdown завершается ошибкой после ограниченного таймаута', async () => {
  let forcedClose = 0;
  let ends = 0;
  const events = [];
  const shutdown = createShutdown({
    server: {
      close() {},
      closeAllConnections() {
        forcedClose += 1;
      },
    },
    pool: {
      async end() {
        ends += 1;
      },
    },
    logger: makeLogger(events),
    timeoutMs: 15,
  });
  await assert.rejects(shutdown('SIGTERM'), /timed out after 15 ms/i);
  assert.equal(forcedClose, 1);
  assert.equal(ends, 1);
  assert.equal(events.at(-1).event, 'shutdown_failed');
});
