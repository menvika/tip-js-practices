import assert from 'node:assert/strict';
import express from 'express';
import test from 'node:test';
import { createLogger, requestLogger } from '../../src/logger.js';
import { request, startServer } from '../support/http.js';

test('logger пишет одну JSON-запись с обязательными полями', () => {
  const lines = [];
  const logger = createLogger({
    level: 'debug',
    output: (line) => lines.push(line),
    clock: () => new Date('2026-12-08T10:00:00.000Z'),
  });
  logger.info('release_started', { version: '1.0.0' });
  assert.equal(lines.length, 1);
  assert.equal(lines[0].endsWith('\n'), true);
  assert.deepEqual(JSON.parse(lines[0]), {
    timestamp: '2026-12-08T10:00:00.000Z',
    level: 'info',
    event: 'release_started',
    version: '1.0.0',
  });
});

test('logger отбрасывает события ниже настроенного уровня', () => {
  const lines = [];
  const logger = createLogger({ level: 'warn', output: (line) => lines.push(line) });
  logger.debug('debug_event');
  logger.info('info_event');
  logger.warn('warn_event');
  logger.error('error_event');
  assert.deepEqual(
    lines.map((line) => JSON.parse(line).level),
    ['warn', 'error'],
  );
});

test('logger скрывает password, authorization, cookie и connectionString', () => {
  const lines = [];
  const logger = createLogger({ level: 'info', output: (line) => lines.push(line) });
  logger.info('request_context', {
    password: 'secret',
    nested: { Authorization: 'Bearer token', cookie: 'sid=secret' },
    items: [{ connectionString: 'postgresql://user:secret@host/db' }],
  });
  const serialized = lines[0];
  assert.equal((serialized.match(/\[REDACTED\]/g) ?? []).length, 4);
  assert.doesNotMatch(serialized, /secret|Bearer token|sid=secret|postgresql:/);
});

test('requestLogger возвращает X-Request-Id и фиксирует метод, путь, статус и durationMs', async () => {
  const lines = [];
  const times = [10, 14.25];
  const logger = createLogger({ level: 'info', output: (line) => lines.push(line) });
  const app = express();
  app.use(requestLogger({ logger, createRequestId: () => 'req-123', clock: () => times.shift() }));
  app.get('/health/live', (req, res) => res.status(200).json({ status: 'ok' }));
  const running = await startServer(app);
  try {
    const answer = await request(running.origin, '/health/live?token=private');
    assert.equal(answer.response.status, 200);
    const requestId = answer.response.headers.get('x-request-id');
    assert.ok(requestId);
    await new Promise((resolve) => setImmediate(resolve));
    const records = lines.map((line) => JSON.parse(line));
    const record = records.find((item) => item.event === 'http_request');
    assert.equal(record.requestId, requestId);
    assert.equal(record.method, 'GET');
    assert.equal(record.path, '/health/live');
    assert.equal(record.status, 200);
    assert.equal(record.durationMs, 4.3);
    assert.doesNotMatch(record.path, /token|private/);
  } finally {
    await running.close();
  }
});
