import { randomUUID } from 'node:crypto';
import { performance } from 'node:perf_hooks';

const LEVELS = ['debug', 'info', 'warn', 'error'];
const SENSITIVE_KEYS = new Set(['password', 'authorization', 'cookie', 'connectionstring']);

function redact(value) {
  if (Array.isArray(value)) {
    return value.map(redact);
  }
  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, nested]) => [
        key,
        SENSITIVE_KEYS.has(key.toLowerCase()) ? '[REDACTED]' : redact(nested),
      ]),
    );
  }
  return value;
}

export function createLogger({ level = 'info', output, clock = () => new Date() } = {}) {
  const threshold = LEVELS.indexOf(level);
  if (threshold < 0) {
    throw new TypeError('Недопустимый уровень логирования.');
  }
  const write = output ?? ((line) => process.stdout.write(line));
  const log = (severity, event, fields = {}) => {
    if (LEVELS.indexOf(severity) < threshold) {
      return;
    }
    const record = redact({ ...fields, timestamp: clock().toISOString(), level: severity, event });
    const line = `${JSON.stringify(record)}\n`;
    if (typeof write === 'function') {
      write(line);
    } else {
      write.write(line);
    }
  };
  return Object.fromEntries(
    LEVELS.map((severity) => [severity, (event, fields) => log(severity, event, fields)]),
  );
}

export function requestLogger({
  logger,
  createRequestId = randomUUID,
  clock = () => performance.now(),
} = {}) {
  if (!logger || typeof logger.info !== 'function') {
    throw new TypeError('Для requestLogger требуется logger.');
  }
  return (req, res, next) => {
    const requestId = createRequestId();
    const startedAt = clock();
    const path = req.originalUrl.split('?', 1)[0];
    req.requestId = requestId;
    res.setHeader('X-Request-Id', requestId);
    res.once('finish', () => {
      const durationMs = Math.max(0, Math.round((clock() - startedAt) * 10) / 10);
      logger.info('http_request', {
        requestId,
        method: req.method,
        path,
        status: res.statusCode,
        durationMs,
      });
    });
    next();
  };
}
