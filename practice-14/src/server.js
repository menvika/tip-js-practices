import { createApp } from './app.js';
import { readConfig } from './config.js';
import { createPool } from './db.js';
import { createShutdown } from './lifecycle.js';
import { createLogger } from './logger.js';
import { createPostgresStore } from './store.js';
import { once } from 'node:events';

let pool;
let server;
let logger;

try {
  const config = readConfig();
  logger = createLogger({ level: config.logLevel });
  pool = createPool(config.connectionString);
  const store = createPostgresStore(pool);
  await store.ping();
  const app = createApp({
    store,
    enableDebugReset: config.enableDebugReset,
    releaseVersion: config.releaseVersion,
    jsonBodyLimitBytes: config.jsonBodyLimitBytes,
    logger,
  });
  server = app.listen(config.port, config.host);
  await once(server, 'listening');
  logger.info('server_started', {
    host: config.host,
    port: config.port,
    version: config.releaseVersion,
    environment: config.environment,
  });
  const shutdown = createShutdown({ server, pool, logger });
  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.once(signal, () => {
      void shutdown(signal).then(
        () => {
          process.exitCode = 0;
        },
        () => {
          process.exitCode = 1;
        },
      );
    });
  }
} catch (error) {
  (logger ?? createLogger()).error('startup_failed', {
    code: typeof error?.code === 'string' ? error.code : 'STARTUP_ERROR',
  });
  if (pool) {
    await pool.end().catch(() => {});
  }
  process.exitCode = 1;
}
