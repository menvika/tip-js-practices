import assert from 'node:assert/strict';
import test from 'node:test';
import { readConfig } from '../../src/config.js';

const baseEnv = { DATABASE_URL: 'postgresql://tip_app:secret@127.0.0.1:5432/tip_tasks' };

test('readConfig читает API_HOST и отклоняет пробельное значение', () => {
  assert.equal(readConfig({ ...baseEnv, API_HOST: '0.0.0.0' }).host, '0.0.0.0');
  for (const API_HOST of ['', ' ', 'api host', `h${'x'.repeat(255)}`]) {
    assert.throws(() => readConfig({ ...baseEnv, API_HOST }), /API_HOST/);
  }
});

test('readConfig применяет безопасные значения NODE_ENV, LOG_LEVEL и RELEASE_VERSION', () => {
  const defaults = readConfig(baseEnv);
  assert.equal(defaults.host, '127.0.0.1');
  assert.equal(defaults.environment, 'development');
  assert.equal(defaults.logLevel, 'info');
  assert.equal(defaults.releaseVersion, '0.0.0-local');
  assert.equal(defaults.jsonBodyLimitBytes, 16384);

  const configured = readConfig({
    ...baseEnv,
    NODE_ENV: 'test',
    LOG_LEVEL: 'warn',
    RELEASE_VERSION: '1.0.0-rc.1',
    JSON_BODY_LIMIT_BYTES: '4096',
  });
  assert.equal(configured.environment, 'test');
  assert.equal(configured.logLevel, 'warn');
  assert.equal(configured.releaseVersion, '1.0.0-rc.1');
  assert.equal(configured.jsonBodyLimitBytes, 4096);
});

test('readConfig отклоняет неизвестные environment, log level и release version', () => {
  for (const [key, value] of [
    ['NODE_ENV', 'staging'],
    ['LOG_LEVEL', 'trace'],
    ['RELEASE_VERSION', '1.0.0+build'],
    ['RELEASE_VERSION', 'x'.repeat(65)],
    ['JSON_BODY_LIMIT_BYTES', '0'],
    ['JSON_BODY_LIMIT_BYTES', '1048577'],
  ]) {
    assert.throws(() => readConfig({ ...baseEnv, [key]: value }), new RegExp(key));
  }
});

test('readConfig запрещает ENABLE_DEBUG_RESET=true в production', () => {
  assert.equal(
    readConfig({ ...baseEnv, NODE_ENV: 'production', ENABLE_DEBUG_RESET: 'false' })
      .enableDebugReset,
    false,
  );
  assert.throws(
    () => readConfig({ ...baseEnv, NODE_ENV: 'production', ENABLE_DEBUG_RESET: 'true' }),
    /production/,
  );
});
