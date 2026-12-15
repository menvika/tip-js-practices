export function createShutdown({ server, pool, logger, timeoutMs = 10000 } = {}) {
  if (!server || typeof server.close !== 'function') {
    throw new TypeError('Для shutdown требуется HTTP-сервер.');
  }
  if (!pool || typeof pool.end !== 'function') {
    throw new TypeError('Для shutdown требуется pool PostgreSQL.');
  }
  if (!logger || typeof logger.info !== 'function' || typeof logger.error !== 'function') {
    throw new TypeError('Для shutdown требуется logger.');
  }
  if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) {
    throw new TypeError('timeoutMs должен быть положительным числом.');
  }

  let shutdownPromise;
  let poolEndPromise;
  const endPool = () => {
    poolEndPromise ??= Promise.resolve().then(() => pool.end());
    return poolEndPromise;
  };

  return (signal = 'SIGTERM') => {
    if (shutdownPromise) {
      return shutdownPromise;
    }
    shutdownPromise = (async () => {
      logger.info('shutdown_started', { signal });
      let timeout;
      const graceful = new Promise((resolve, reject) => {
        try {
          server.close((error) => (error ? reject(error) : resolve()));
        } catch (error) {
          reject(error);
        }
      }).then(endPool);
      const deadline = new Promise((resolve, reject) => {
        timeout = setTimeout(() => {
          server.closeAllConnections?.();
          endPool().catch(() => {});
          reject(new Error(`Shutdown timed out after ${timeoutMs} ms.`));
        }, timeoutMs);
      });
      try {
        await Promise.race([graceful, deadline]);
        logger.info('shutdown_completed', { signal });
      } catch (error) {
        logger.error('shutdown_failed', { signal });
        throw error;
      } finally {
        clearTimeout(timeout);
      }
    })();
    return shutdownPromise;
  };
}
