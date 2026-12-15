import { Router } from 'express';

export function createHealthRouter({ store, releaseVersion = '0.0.0-local' } = {}) {
  if (!store || typeof store.ping !== 'function') {
    throw new TypeError('Для health router требуется хранилище с методом ping.');
  }
  const router = Router();
  router.get('/live', (req, res) => {
    res.json({ status: 'ok' });
  });
  router.get('/ready', async (req, res) => {
    try {
      if (await store.ping()) {
        return res.json({ status: 'ready', version: releaseVersion });
      }
    } catch {
      // Клиенту возвращается только безопасное состояние готовности.
    }
    return res.status(503).json({ status: 'not_ready', version: releaseVersion });
  });
  return router;
}
