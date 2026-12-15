function parsePort(raw) {
  if (!/^\d+$/.test(raw)) {
    throw new Error('API_PORT должен быть целым числом от 1024 до 65535.');
  }
  const port = Number(raw);
  if (!Number.isInteger(port) || port < 1024 || port > 65535) {
    throw new Error('API_PORT должен быть целым числом от 1024 до 65535.');
  }
  return port;
}

function parseBoolean(raw, name) {
  if (raw === undefined) {
    return false;
  }
  if (raw === 'true') {
    return true;
  }
  if (raw === 'false') {
    return false;
  }
  throw new Error(`${name} должен быть true или false.`);
}

const ENVIRONMENTS = new Set(['development', 'test', 'production']);
const LOG_LEVELS = new Set(['debug', 'info', 'warn', 'error']);
const RELEASE_VERSION_PATTERN = /^[A-Za-z0-9._-]{1,64}$/;

function parseJsonBodyLimit(raw) {
  if (!/^\d+$/.test(raw)) {
    throw new Error('JSON_BODY_LIMIT_BYTES должен быть целым числом от 1 до 1048576.');
  }
  const limit = Number(raw);
  if (!Number.isInteger(limit) || limit < 1 || limit > 1048576) {
    throw new Error('JSON_BODY_LIMIT_BYTES должен быть целым числом от 1 до 1048576.');
  }
  return limit;
}

export function readConfig(env = process.env) {
  const connectionString = env.DATABASE_URL?.trim();
  if (!connectionString) {
    throw new Error('Не задан DATABASE_URL. Создайте .env по образцу .env.example.');
  }
  const host = env.API_HOST ?? '127.0.0.1';
  if (typeof host !== 'string' || host.length > 255 || !host || /\s/.test(host)) {
    throw new Error(
      'API_HOST должен быть непустой строкой без пробелов длиной не более 255 символов.',
    );
  }
  const environment = env.NODE_ENV ?? 'development';
  if (!ENVIRONMENTS.has(environment)) {
    throw new Error('NODE_ENV должен быть development, test или production.');
  }
  const logLevel = env.LOG_LEVEL ?? 'info';
  if (!LOG_LEVELS.has(logLevel)) {
    throw new Error('LOG_LEVEL должен быть debug, info, warn или error.');
  }
  const releaseVersion = env.RELEASE_VERSION ?? '0.0.0-local';
  if (typeof releaseVersion !== 'string' || !RELEASE_VERSION_PATTERN.test(releaseVersion)) {
    throw new Error('RELEASE_VERSION содержит недопустимое значение.');
  }
  const enableDebugReset = parseBoolean(env.ENABLE_DEBUG_RESET, 'ENABLE_DEBUG_RESET');
  if (environment === 'production' && enableDebugReset) {
    throw new Error('ENABLE_DEBUG_RESET нельзя включать в production.');
  }
  return {
    host,
    port: parsePort(env.API_PORT ?? '5505'),
    connectionString,
    enableDebugReset,
    environment,
    logLevel,
    releaseVersion,
    jsonBodyLimitBytes: parseJsonBodyLimit(env.JSON_BODY_LIMIT_BYTES ?? '16384'),
  };
}
